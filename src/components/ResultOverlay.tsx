import type { GameState } from '@/game/engine';

interface Props {
  state: GameState;
  answer: string;
  onNewGame: () => void;
}

export default function ResultOverlay({ state, answer, onNewGame }: Props) {
  const won = state.phase === 'won';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur">
      <div
        className="w-full max-w-sm rounded-2xl border p-8 text-center"
        style={{
          background: 'var(--bg-elevated)',
          borderColor: won ? 'var(--emerald-border)' : 'var(--danger)',
          boxShadow: won ? '0 0 80px var(--glow-emerald)' : '0 0 80px rgba(248,113,113,0.15)',
        }}
      >
        <div className="mb-2 text-4xl" style={{ color: won ? 'var(--emerald)' : 'var(--danger)' }}>
          {won ? '◆' : '✕'}
        </div>
        <h2
          className="mb-4 text-lg font-black uppercase tracking-[0.3em]"
          style={{ color: won ? 'var(--emerald)' : 'var(--danger)' }}
        >
          {won ? 'Solved' : 'Blackout'}
        </h2>

        <div className="mb-6 flex justify-center gap-1.5">
          {answer.split('').map((letter, i) => (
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

        <p className="mb-6 text-sm" style={{ color: 'var(--text-dim)' }}>
          {won ? (
            <>
              Solved in {state.maxTurns - state.turnsLeft} of {state.maxTurns} turns ·{' '}
              <span style={{ color: 'var(--amber)' }}>{state.echoPulses} light</span>
            </>
          ) : (
            <>You ran out of turns. The word stays in the dark.</>
          )}
        </p>

        <button
          type="button"
          onClick={onNewGame}
          className="h-12 w-full rounded-xl text-sm font-black uppercase tracking-[0.2em] text-black transition hover:brightness-110"
          style={{ background: 'var(--accent)' }}
        >
          Next Puzzle
        </button>
      </div>
    </div>
  );
}
