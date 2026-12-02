// Generates a fresh 10-riddle chain with Claude: the answer to riddle N is the
// clue for riddle N+1 (clues 2-10 contain the {{PREV}} placeholder). Runs on the
// server only. A second "solver" pass must reproduce every answer from the
// clues alone before a chain is accepted.
import { createHash } from 'node:crypto';

const API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
const DIFFICULTY = ['EASY', 'EASY', 'MEDIUM', 'MEDIUM', 'CHALLENGING', 'CHALLENGING', 'HARD', 'HARD', 'VERY HARD', 'FINAL'];
const POINTS = [100, 200, 350, 500, 700, 1000, 1400, 1900, 2500, 4000];
const TOPICS = [
    'nature and animals', 'food and cooking', 'space and astronomy', 'sports and games', 'music and instruments',
    'geography and travel', 'history and inventions', 'the human body', 'weather and seasons', 'words and wordplay',
    'maths and numbers', 'the ocean', 'travel and transport', 'colours and art', 'tools and the home'
];

// Must match normalizeAnswer() in js/game.js.
export function normalizeAnswer(raw) {
    let value = String(raw).trim().toLowerCase().replace(/\s+/g, ' ');
    value = value.replace(/[.,!?;:]+$/, '');
    value = value.replace(/^\$/, '');
    value = value.replace(/%$/, '');
    return value;
}

const sha256 = (value) => createHash('sha256').update(value).digest('hex');

async function callClaude(apiKey, system, user, maxTokens = 4000) {
    const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: MODEL, max_tokens: maxTokens, system, messages: [{ role: 'user', content: user }] }),
        signal: AbortSignal.timeout(40000)
    });
    if (!res.ok) throw new Error(`Anthropic API ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const data = await res.json();
    const text = data.content?.filter((b) => b.type === 'text').map((b) => b.text).join('') || '';
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('No JSON in model response');
    return JSON.parse(match[0]);
}

const GENERATE_SYSTEM = `You write a daily chained riddle game for a general audience (English).
Produce exactly 10 riddles forming a chain: the ANSWER to riddle N is used as a CLUE inside riddle N+1.
Rules:
- Riddle 1 stands alone. Riddles 2-10 MUST each contain the literal token {{PREV}} where the previous answer goes, and must be unsolvable without it being a meaningful part of the puzzle (e.g. wordplay on it, a fact about it, its opposite, a number derived from it).
- Every answer is ONE common word or ONE whole number, lowercase, no articles, with exactly one correct answer a reasonable adult could reach. List any equally valid spellings/synonyms as extra accepted answers (max 3).
- Difficulty rises steadily from very easy (riddle 1) to a genuinely tricky finale (riddle 10).
- Only use facts you are certain are true. No trivia that is local, dated or disputed. Family friendly.
- hint1 nudges gently; hint2 narrows it strongly without stating the answer. explanation is one sentence.
Reply with JSON only: {"riddles":[{"clue":"","answers":["canonical","alt"],"hint1":"","hint2":"","explanation":""}, ... x10]}`;

const SOLVER_SYSTEM = `You solve chained riddles. Each clue may contain {{PREV}}, which stands for the answer to the previous riddle (you are told it as you go). Solve every riddle in order using only the clue. Answers are one word or one number, lowercase.
Reply with JSON only: {"answers":["...", ... x10]}`;

function validateShape(chain) {
    const riddles = chain?.riddles;
    if (!Array.isArray(riddles) || riddles.length !== 10) throw new Error('Chain must have 10 riddles');
    riddles.forEach((r, i) => {
        const ok = typeof r.clue === 'string' && r.clue.length >= 10 && r.clue.length <= 400
            && Array.isArray(r.answers) && r.answers.length >= 1 && r.answers.length <= 4
            && r.answers.every((a) => typeof a === 'string' && /^[a-z0-9][a-z0-9 -]{0,29}$/.test(normalizeAnswer(a)))
            && ['hint1', 'hint2', 'explanation'].every((k) => typeof r[k] === 'string' && r[k].length > 0);
        if (!ok) throw new Error(`Riddle ${i + 1} malformed`);
        if (i === 0 && r.clue.includes('{{PREV}}')) throw new Error('Riddle 1 must not use {{PREV}}');
        if (i > 0 && !r.clue.includes('{{PREV}}')) throw new Error(`Riddle ${i + 1} missing {{PREV}}`);
        const canonical = normalizeAnswer(r.answers[0]);
        if ([r.clue, r.hint1].some((t) => t.toLowerCase().includes(canonical) && canonical.length > 2)) {
            throw new Error(`Riddle ${i + 1} leaks its answer`);
        }
    });
    if (new Set(riddles.map((r) => normalizeAnswer(r.answers[0]))).size !== 10) throw new Error('Duplicate answers in chain');
}

async function verifySolvable(apiKey, riddles) {
    const clues = riddles.map((r, i) => `${i + 1}. ${r.clue}`).join('\n');
    // The solver gets the true previous answer as {{PREV}} context and must still
    // reproduce each riddle's answer from the clue alone; this catches wrong or
    // ambiguous riddles.
    const prevContext = riddles.map((r, i) => (i === 0 ? 'none' : r.answers[0])).join(', ');
    const out = await callClaude(
        apiKey, SOLVER_SYSTEM,
        `Riddles:\n${clues}\n\nThe true answer to each preceding riddle, in order for {{PREV}} (riddle 1 has none): ${prevContext}`,
        1500
    );
    if (!Array.isArray(out.answers) || out.answers.length !== 10) throw new Error('Solver returned bad shape');
    out.answers.forEach((a, i) => {
        const accepted = riddles[i].answers.map(normalizeAnswer);
        if (!accepted.includes(normalizeAnswer(a))) throw new Error(`Solver disagreed on riddle ${i + 1}`);
    });
}

function pickTopic(seed) {
    return TOPICS[parseInt(sha256(seed).slice(0, 8), 16) % TOPICS.length];
}

export async function generateChain({ apiKey, playerId, dateKey, attempts = 3 }) {
    const topic = pickTopic(`${playerId}|${dateKey}`);
    let lastError;
    for (let attempt = 0; attempt < attempts; attempt++) {
        try {
            const chain = await callClaude(
                apiKey, GENERATE_SYSTEM,
                `Theme for today's chain: ${topic}. Variation seed: ${sha256(`${playerId}|${dateKey}|${attempt}`).slice(0, 8)} (use it only to vary your choices).`
            );
            validateShape(chain);
            await verifySolvable(apiKey, chain.riddles);
            const idBase = `gen-${dateKey}-${sha256(playerId).slice(0, 8)}`;
            return chain.riddles.map((r, i) => ({
                id: `${idBase}-${String(i + 1).padStart(2, '0')}`,
                tier: i + 1,
                difficulty: DIFFICULTY[i],
                clue: r.clue,
                answerHashes: [...new Set(r.answers.map((a) => sha256(normalizeAnswer(a))))],
                answer: normalizeAnswer(r.answers[0]),
                hint1: r.hint1,
                hint2: r.hint2,
                explanation: r.explanation,
                theme: normalizeAnswer(r.answers[0]),
                points: POINTS[i]
            }));
        } catch (error) {
            lastError = error;
            console.error(`Chain generation attempt ${attempt + 1} failed:`, error.message);
        }
    }
    throw lastError;
}
