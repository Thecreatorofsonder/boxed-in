import type { Config } from '@netlify/functions';
import OpenAI from 'openai';

export const config: Config = {
  path: '/api/boxbot',
  method: 'POST',
  rateLimit: { windowLimit: 8, windowSize: 60, aggregateBy: ['ip'] },
};

export default async function boxbot(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return new Response(null, { status: 400 });

  const decoder = new TextDecoder();
  let body = '';
  let bytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 2500) {
        await reader.cancel();
        return new Response(null, { status: 413 });
      }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
  } catch {
    return new Response(null, { status: 400 });
  }

  // Accept only the game transcript format, with no free-form prompt input.
  const header = /^(won|lost|quit) [A-Z]{6} (normal|swapped) (extra-simple|simple|medium|master|extra-master) \d{1,2}\/\d{1,2} \d{1,2}$/;
  const move = /^(left|right) [A-Z]{3} [0-5] [0-3] (spent|refunded)$/;
  const [round, ...moves] = body.split('\n');
  if (!header.test(round) || moves.some(line => !move.test(line))) {
    return new Response(null, { status: 400 });
  }

  try {
    const client = new OpenAI({ timeout: 10_000, maxRetries: 0 });
    const result = await client.chat.completions.create({
      model: 'gpt-4.1-mini',
      max_completion_tokens: 180,
      messages: [
        {
          role: 'system',
          content: 'You are BoxBot, a coach for Boxed In. Use only the supplied transcript. The first line is outcome, answer in canonical order, whether physical halves were swapped, difficulty, turns used/available, and number of final solve attempts. Each subsequent line is a chronological half guess: physical side, guess, echo, exact letters, and turn cost. Echo measures sound similarity. An echo of 3 or more reveals alphabetical radar arrows on that half. In 2–3 plain-text sentences mention a specific clue or sequence, distinguish observable clue use from uncertain luck without assigning scores or odds, and give one practical tip. Do not assume which clues the player saw beyond what the transcript supports. Do not invent full-word guesses or their timing.',
        },
        { role: 'user', content: body },
      ],
    });
    const analysis = result.choices[0]?.message.content?.trim();
    if (analysis) return Response.json({ analysis });
  } catch {
    return new Response(null, { status: 503 });
  }
  return new Response(null, { status: 503 });
}
