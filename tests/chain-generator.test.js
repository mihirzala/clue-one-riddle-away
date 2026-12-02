import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateChain, normalizeAnswer } from '../lib/chain-generator.js';

const words = ['sun', 'moon', 'star', 'comet', 'orbit', 'planet', 'galaxy', 'nebula', 'eclipse', 'telescope'];
const chain = () => ({
    riddles: words.map((w, i) => ({
        clue: i === 0 ? 'I rise in the east and warm the day.' : `Linked to {{PREV}}, riddle number ${i + 1} points to something else.`,
        answers: [w], hint1: 'A small nudge.', hint2: 'A bigger nudge.', explanation: 'Because.'
    }))
});

function stubClaude(responder) {
    globalThis.fetch = async (_url, init) => {
        const body = JSON.parse(init.body);
        return { ok: true, json: async () => ({ content: [{ type: 'text', text: JSON.stringify(responder(body)) }] }) };
    };
}

test('accepts a valid, solver-verified chain and hashes answers', async () => {
    stubClaude((body) => (body.system.includes('solve') ? { answers: words } : chain()));
    const riddles = await generateChain({ apiKey: 'k', playerId: 'player-12345', dateKey: '2026-12-02', attempts: 1 });
    assert.equal(riddles.length, 10);
    assert.equal(riddles[0].difficulty, 'EASY');
    assert.equal(riddles[9].difficulty, 'FINAL');
    assert.equal(riddles[0].answerHashes[0].length, 64);
    assert.ok(riddles.slice(1).every((r) => r.clue.includes('{{PREV}}')));
});

test('rejects a chain when the solver disagrees', async () => {
    stubClaude((body) => (body.system.includes('solve') ? { answers: words.map(() => 'nope') } : chain()));
    await assert.rejects(generateChain({ apiKey: 'k', playerId: 'player-12345', dateKey: '2026-12-02', attempts: 1 }), /Solver disagreed/);
});

test('rejects a chain whose later riddle lacks {{PREV}}', async () => {
    stubClaude(() => { const c = chain(); c.riddles[4].clue = 'No placeholder in this one at all.'; return c; });
    await assert.rejects(generateChain({ apiKey: 'k', playerId: 'player-12345', dateKey: '2026-12-02', attempts: 1 }), /missing \{\{PREV\}\}/);
});

test('normalizeAnswer matches the client rules', () => {
    assert.equal(normalizeAnswer('  Moon! '), 'moon');
});
