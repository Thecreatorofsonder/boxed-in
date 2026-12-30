import { DIFFICULTIES, type GameState, type GuessRecord, type Side, type Difficulty } from './engine';
import { scoreEcho } from './phonetics';
import { NORMALIZED_ANSWERS, THREE_LETTER_SET } from './words';

export type Round = {
  id: string;
  dailyDate: string | null;
  outcome: 'won' | 'lost' | 'quit';
  answer: string;
  difficulty: Difficulty;
  swapped: boolean;
  turns: number;
  guesses: GuessRecord[];
};

export type Community = { players: number; guesses: { word: string; side: Side; players: number }[] };
export const emptyCommunity: Community = { players: 0, guesses: [] };

export function makeRound(id: string, state: GameState, dailyDate: string | null): Round | null {
  if (state.phase === 'playing') return null;
  return {
    id, dailyDate, outcome: state.phase, answer: state.answer, difficulty: state.difficulty,
    swapped: state.swap, turns: state.maxTurns - state.turnsLeft, guesses: [...state.guesses].reverse(),
  };
}

const halves = [...new Set(NORMALIZED_ANSWERS.flatMap(word => [word.slice(0, 3), word.slice(3)]))];
const probes = [...THREE_LETTER_SET];
const exactCount = (guess: string, candidate: string) =>
  [...guess].filter((letter, index) => letter === candidate[index]).length;

export function alternatives(round: Round) {
  const pools = { left: halves, right: halves };
  const seen = { left: new Set<string>(), right: new Set<string>() };
  return round.guesses.map(guess => {
    const side = guess.orientation ? (guess.side === 'left' ? 'right' : 'left') : guess.side;
    const candidates = pools[side];
    const used = seen[side];
    let word = '';
    let best = Infinity;
    for (const probe of probes) {
      if (used.has(probe)) continue;
      const groups = new Map<string, number>();
      for (const candidate of candidates) {
        const { total } = scoreEcho(probe, candidate);
        const key = `${total}:${exactCount(probe, candidate)}`;
        groups.set(key, (groups.get(key) ?? 0) + 1);
      }
      const score = [...groups.values()].reduce((sum, count) => sum + count ** 2, 0);
      if (score < best || (score === best && candidates.includes(probe) && !candidates.includes(word))) {
        best = score;
        word = probe;
      }
      if (best === candidates.length) break;
    }
    const remaining = candidates.filter(candidate =>
      scoreEcho(guess.word, candidate).total === guess.echo && exactCount(guess.word, candidate) === guess.exact,
    );
    pools[side] = remaining;
    used.add(guess.word);
    return { guess, word: candidates.length ? word : '', remaining: remaining.length };
  });
}

export function summarize(rounds: Round[]) {
  const wins = rounds.filter(round => round.outcome === 'won');
  const twoSides = rounds.filter(round => new Set(round.guesses.map(guess => guess.side)).size === 2);
  const radar = rounds.filter(round => round.guesses.some(guess => guess.echo >= 3));
  const tip = !rounds.length ? 'Play a round to get a coaching tip.'
    : twoSides.length < rounds.length / 2 ? 'Try a guess on both halves early to collect clues for the full word.'
    : radar.length < rounds.length / 2 ? 'Change the middle vowel after a weak echo to test a different sound.'
    : 'Use the radar arrows to rule out letters before spending a turn on the full word.';
  return {
    wins: wins.length, twoSides: twoSides.length, radar: radar.length, tip,
    average: wins.length ? (wins.reduce((sum, round) => sum + round.turns, 0) / wins.length).toFixed(1) : '—',
    achievements: [
      { title: 'Boxed In', description: 'Solve your first puzzle.', unlocked: wins.length > 0 },
      { title: 'Daily Solver', description: 'Solve a daily puzzle.', unlocked: wins.some(round => round.dailyDate) },
      { title: 'Double Echo', description: 'Earn radar clues on both halves in one round.', unlocked: rounds.some(round => new Set(round.guesses.filter(guess => guess.echo >= 3).map(guess => guess.side)).size === 2) },
      { title: 'Quick Study', description: 'Solve a round in three turns or fewer.', unlocked: wins.some(round => round.turns <= 3) },
      { title: 'Five Down', description: 'Solve five puzzles.', unlocked: wins.length >= 5 },
    ],
  };
}

export function validRound(round: Round) {
  if (!round || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(round.id)
    || !Object.prototype.hasOwnProperty.call(DIFFICULTIES, round.difficulty)
    || !['won', 'lost', 'quit'].includes(round.outcome)
    || typeof round.answer !== 'string' || !/^[A-Z]{6}$/.test(round.answer)
    || typeof round.swapped !== 'boolean'
    || !Number.isInteger(round.turns) || round.turns < 0 || round.turns > DIFFICULTIES[round.difficulty].turns
    || !Array.isArray(round.guesses) || round.guesses.length > 50) return false;
  return round.guesses.every(guess => guess && ['left', 'right'].includes(guess.side)
    && THREE_LETTER_SET.has(guess.word) && Number.isInteger(guess.id)
    && Number.isInteger(guess.echo) && guess.echo >= 0 && guess.echo <= 5
    && Number.isInteger(guess.exact) && guess.exact >= 0 && guess.exact <= 3);
}
