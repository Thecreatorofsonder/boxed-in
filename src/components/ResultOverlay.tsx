import { useState } from 'react';
import type { GameState } from '@/game/engine';

interface Props {
  state: GameState;
  isDaily: boolean;
  onHome: () => void;
  onReview: () => void;
  onNewGame: () => void;
}

export default function ResultOverlay({ state, isDaily, onHome, onNewGame, onReview }: Props) {
  const [analysis, setAnalysis] = useState('');
  const [requestState, setRequestState] = useState<'idle' | 'loading' | 'error'>('idle');
  const won = state.phase === 'won';
  const guesses = [...state.guesses].reverse();
  const best = guesses.reduce<(typeof guesses)[number] | undefined>(
    (current, guess) => !current || guess.echo > current.echo || (guess.echo === current.echo && guess.exact > current.exact) ? guess : current,
    undefined,
  );
  const sidesTried = new Set(guesses.map(guess => guess.side)).size;
  const tip = sidesTried < 2
    ? 'Try a guess on each half to gather clues for the whole word.'
    : guesses.some(guess => guess.echo >= 3)
      ? 'After a strong echo, use the radar arrows to narrow each slot alphabetically.'
      : 'Try a different vowel sound when a half gives you a weak echo.';

  const litSides = new Set(guesses.filter(guess => guess.echo >= 3).map(guess => guess.side)).size;
  const skill = litSides
    ? `Your guesses earned radar clues on ${litSides === 2 ? 'both halves' : 'one half'}.`
    : guesses.length ? 'Your half guesses stayed below the threshold for radar clues.'
      : 'There are no half guesses to assess.';
  const luck = won && litSides === 0
    ? 'You solved without earning radar clues. The guess history can’t show how much luck helped.'
    : 'The guess history alone can’t tell how much luck affected this round.';

  async function getAnalysis() {
    setRequestState('loading');
    try {
      const round = `${state.phase} ${state.answer} ${state.swap ? 'swapped' : 'normal'} ${state.difficulty} ${state.maxTurns - state.turnsLeft}/${state.maxTurns} ${state.solveAttempts}`;
      const moves = guesses.map(guess =>
        `${guess.side} ${guess.word} ${guess.echo} ${guess.exact} ${guess.refunded ? 'refunded' : 'spent'}`,
      );
      const response = await fetch('/api/boxbot', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: [round, ...moves].join('\n'),
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok) throw new Error('Analysis unavailable');
      const result = await response.json();
      if (typeof result.analysis !== 'string' || !result.analysis.trim()) throw new Error('Empty analysis');
      setAnalysis(result.analysis);
      setRequestState('idle');
    } catch {
      setRequestState('error');
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="result-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur">
      <div
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border p-5 sm:p-8 text-center"
        style={{
          background: 'var(--bg-elevated)',
          borderColor: won ? 'var(--emerald-border)' : 'var(--danger)',
          boxShadow: won ? '0 0 80px var(--glow-emerald)' : '0 0 80px rgba(248,113,113,0.15)',
        }}
      >
        <div className="mb-2 text-4xl" style={{ color: won ? 'var(--emerald)' : 'var(--danger)' }}>
          {won ? '◆' : '✕'}
        </div>
        <h2 id="result-title"
          className="mb-4 text-lg font-black uppercase tracking-[0.3em]"
          style={{ color: won ? 'var(--emerald)' : 'var(--danger)' }}
        >
          {won ? 'Solved' : state.phase === 'quit' ? 'Puzzle revealed' : 'Out of turns'}
        </h2>

        <div className="mb-6 flex justify-center gap-1.5">
          {state.answer.split('').map((letter, i) => (
            <div
              key={i}
              className="flex h-14 w-11 items-center justify-center rounded-xl text-2xl font-black"
              style={{
                border: `1px solid ${i < 3 ? 'var(--accent-border)' : 'var(--amber-soft)'}`,
                background: i < 3 ? 'var(--accent-soft)' : 'var(--amber-soft)',
                color: i < 3 ? 'var(--accent)' : 'var(--amber)',
              }}
            >
              {letter}
            </div>
          ))}
        </div>

        <section className="mb-5 space-y-3 text-left text-sm" aria-labelledby="boxbot-title">
          <h3 id="boxbot-title" className="font-serif text-2xl font-bold">BoxBot</h3>
          <p style={{ color: 'var(--text-dim)' }}>
            {state.maxTurns - state.turnsLeft} of {state.maxTurns} turns used · {guesses.length} half {guesses.length === 1 ? 'guess' : 'guesses'} · {state.solveAttempts} full-word {state.solveAttempts === 1 ? 'attempt' : 'attempts'}
          </p>
          {best ? (
            <p><strong>{best.word}</strong> was your strongest echo on the {best.side} half, scoring {best.echo} echo with {best.exact} exact {best.exact === 1 ? 'letter' : 'letters'}.</p>
          ) : <p>You submitted no half guesses.</p>}
          {guesses.length > 0 && (
            <details>
              <summary className="cursor-pointer font-semibold">Review your guesses</summary>
              <ol className="mt-2 space-y-1">
                {guesses.map(guess => (
                  <li key={guess.id} className="flex justify-between gap-2 border-b py-1" style={{ borderColor: 'var(--border)' }}>
                    <span className="font-bold">{guess.word} <span className="font-normal">· {guess.side}</span></span>
                    <span>{guess.echo} echo · {guess.exact} exact</span>
                  </li>
                ))}
              </ol>
            </details>
          )}
          <div className="space-y-2 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
            <p><strong>Skill.</strong> {skill}</p>
            <p><strong>Luck.</strong> {luck}</p>
            <p><strong>Try next time.</strong> {tip}</p>
          </div>
          <div aria-live="polite" className="space-y-2">
            {analysis && <p className="rounded-lg p-3" style={{ background: 'var(--accent-soft)' }}>{analysis}</p>}
            {requestState === 'loading' && <p>BoxBot is reviewing your guesses…</p>}
            {requestState === 'error' && <p>Personalized analysis is temporarily unavailable.</p>}
          </div>
          {!analysis && requestState !== 'loading' && (guesses.length > 0 || state.solveAttempts > 0) && (
            <button type="button" onClick={getAnalysis} className="min-h-10 font-semibold underline underline-offset-4" style={{ color: 'var(--accent)' }}>
              {requestState === 'error' ? 'Retry analysis' : 'Get personalized analysis'}
            </button>
          )}
        </section>

        <button type="button" onClick={onReview} className="mb-2 h-12 w-full rounded-xl border text-sm font-bold" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
          Open BoxBot round review
        </button>
        {!isDaily && (
          <button type="button" onClick={onNewGame} className="mb-2 h-12 w-full rounded-xl text-sm font-bold text-black" style={{ background: 'var(--accent)' }}>
            Next Puzzle
          </button>
        )}
        <button autoFocus type="button" onClick={onHome} className="h-12 w-full rounded-xl border text-sm font-bold" style={{ borderColor: 'var(--border)' }}>
          Back to Home
        </button>
      </div>
    </div>
  );
}
