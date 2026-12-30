import type { GameState } from '@/game/engine';

interface Props {
  state: GameState;
  isDaily: boolean;
  onHome: () => void;
  onNewGame: () => void;
}

export default function ResultOverlay({ state, isDaily, onHome, onNewGame }: Props) {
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

        <section className="mb-5 space-y-3 text-left text-sm" aria-label="Gameplay recap">
          <h3 className="text-base font-bold">Gameplay recap</h3>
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
          <p style={{ color: 'var(--text-dim)' }}><strong>Try next time.</strong> {tip}</p>
        </section>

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
