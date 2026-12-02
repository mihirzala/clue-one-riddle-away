import { get, put } from '@vercel/blob';
import { generateChain } from '../lib/chain-generator.js';

const PLAYER_ID_PATTERN = /^[A-Za-z0-9-]{8,64}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// The client's local date may differ from the server's UTC date by up to a day
// in either direction; anything else is rejected so the endpoint can't be used
// to mint unlimited chains for arbitrary dates.
function isPlausibleDate(dateKey) {
    const diff = Math.abs(Date.parse(`${dateKey}T00:00:00Z`) - Date.now());
    return Number.isFinite(diff) && diff < 2 * 24 * 60 * 60 * 1000;
}

async function readCached(pathname) {
    try {
        const result = await get(pathname, { access: 'private', useCache: false });
        if (!result || result.statusCode !== 200) return null;
        return JSON.parse(await new Response(result.stream).text());
    } catch {
        return null;
    }
}

export default async function handler(request, response) {
    if (request.method !== 'GET') {
        response.setHeader('Allow', 'GET');
        return response.status(405).json({ error: 'Method not allowed' });
    }
    const origin = request.headers.origin;
    if (origin) {
        try {
            if (new URL(origin).host !== request.headers.host) return response.status(403).json({ error: 'Invalid origin' });
        } catch {
            return response.status(403).json({ error: 'Invalid origin' });
        }
    }

    const { playerId, date } = request.query;
    if (!PLAYER_ID_PATTERN.test(playerId || '') || !DATE_PATTERN.test(date || '') || !isPlausibleDate(date)) {
        return response.status(400).json({ error: 'Invalid player or date.' });
    }

    // Once a player has today's chain, they always get the same one back.
    const pathname = `chains/${date}/${playerId}.json`;
    const cached = await readCached(pathname);
    if (cached) return response.status(200).json({ riddles: cached });

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) return response.status(503).json({ error: 'Riddle generator not configured.' });

    try {
        const riddles = await generateChain({ apiKey, playerId, dateKey: date });
        try {
            await put(pathname, JSON.stringify(riddles), { access: 'private', addRandomSuffix: false, allowOverwrite: false, contentType: 'application/json' });
        } catch (error) {
            // A concurrent request may have stored one first; serve that so both agree.
            const winner = await readCached(pathname);
            if (winner) return response.status(200).json({ riddles: winner });
            console.error('Failed to cache chain:', error);
        }
        return response.status(200).json({ riddles });
    } catch (error) {
        console.error('Chain generation failed:', error);
        return response.status(503).json({ error: 'Could not generate riddles right now.' });
    }
}
