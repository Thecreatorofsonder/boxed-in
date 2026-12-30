import type { Config } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';
import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from '../../db/index';
import { rounds } from '../../db/schema';
import { dailyAnswer, today } from '../../src/game/daily';
import { emptyCommunity, validRound, type Community, type Round } from '../../src/game/review';

export const config: Config = {
  path: '/api/rounds',
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip'] },
};

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

export default async function handler(request: Request) {
  try {
    const date = new URL(request.url).searchParams.get('daily');
    if (request.method === 'GET' && date !== null) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date >= today()) return json(emptyCommunity);
      const [total] = await db.select({ players: sql<number>`count(*)::int` })
        .from(rounds).where(eq(rounds.dailyDate, date));
      if (total.players < 3) return json(emptyCommunity);
      const guesses = await db.execute<Community['guesses'][number]>(sql`
        select guess->>'word' as word, guess->>'side' as side, count(distinct owner)::int as players
        from rounds cross join lateral jsonb_array_elements(transcript->'guesses') as guess
        where daily_date = ${date}
        group by 1, 2
        having count(distinct owner) >= 2
        order by players desc, word, side
        limit 12
      `);
      return json({ players: total.players, guesses: guesses.rows });
    }

    const token = request.headers.get('authorization')?.match(/^Bearer (\S+)$/)?.[1];
    if (!token) return json({ error: 'Sign in to access saved rounds.' }, 401);
    const url = process.env.VITE_SUPABASE_URL;
    const key = process.env.VITE_SUPABASE_ANON_KEY;
    if (!url || !key) return json({ error: 'Account service is unavailable.' }, 503);
    const auth = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: { user }, error } = await auth.auth.getUser(token);
    if (error || !user) return json({ error: 'Please sign in again.' }, 401);

    if (request.method === 'GET') {
      const history = await db.select({ round: rounds.transcript })
        .from(rounds).where(eq(rounds.owner, user.id)).orderBy(desc(rounds.createdAt));
      return json(history.map(item => item.round));
    }
    if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

    // Bound the transcript before parsing JSON.
    const reader = request.body?.getReader();
    if (!reader) return json({ error: 'Missing round.' }, 400);
    const decoder = new TextDecoder();
    let body = '';
    let bytes = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 12000) {
        await reader.cancel();
        return json({ error: 'Round is too large.' }, 413);
      }
      body += decoder.decode(value, { stream: true });
    }
    let round: Round;
    try {
      round = JSON.parse(body);
    } catch {
      return json({ error: 'Invalid round.' }, 400);
    }
    if (!validRound(round) || (round.dailyDate !== null && (
      !/^\d{4}-\d{2}-\d{2}$/.test(round.dailyDate) || round.dailyDate > today()
      || round.answer !== dailyAnswer(round.dailyDate) || round.difficulty !== 'medium' || round.swapped
    ))) return json({ error: 'Invalid round.' }, 400);

    const [saved] = await db.insert(rounds).values({
      id: round.id, owner: user.id, dailyDate: round.dailyDate, turns: round.turns,
      outcome: round.outcome, transcript: round,
    }).onConflictDoNothing().returning({ round: rounds.transcript });
    if (saved) return json(saved.round, 201);
    const [existing] = await db.select({ round: rounds.transcript }).from(rounds).where(and(
      eq(rounds.owner, user.id), round.dailyDate ? eq(rounds.dailyDate, round.dailyDate) : eq(rounds.id, round.id),
    ));
    return existing ? json(existing.round) : json({ error: 'Round ID already exists.' }, 409);
  } catch {
    return json({ error: 'Saved rounds are temporarily unavailable.' }, 503);
  }
}
