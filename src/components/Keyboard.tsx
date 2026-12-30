import { cn } from '@/lib/utils';
import type { GameState } from '@/game/engine';

interface Props {
  state: GameState;
  pulling: number | null;
  onLetter: (letter: string) => void;
  onBackspace: () => void;
  onSubmit: () => void;
}

const ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

export default function Keyboard({ state, pulling, onLetter, onBackspace, onSubmit }: Props) {
  const full = state.draft.length >= 3;
  return (
    <div className="mx-auto w-full max-w-lg select-none space-y-1.5">
      {ROWS.map((row, ri) => (
        <div key={ri} className="flex justify-center gap-1.5">
          {row.map((letter) => {
            const usable = !!state.available[letter];
            return (
              <button
                key={letter}
                type="button"
                disabled={!usable}
                onClick={() => onLetter(letter)}
                className={cn(
                  'h-12 flex-1 rounded-lg border text-sm font-bold transition-all duration-150',
                  usable ? 'active:scale-90' : 'border-transparent bg-transparent'
                )}
                style={
                  usable
                    ? {
                        borderColor: 'var(--border)',
                        background: 'var(--surface-strong)',
                        color: 'var(--text)',
                      }
                    : undefined
                }
              >
                {usable ? letter : '·'}
              </button>
            );
          })}
        </div>
      ))}
      <div className="flex justify-center gap-1.5 pt-1">
        <button
          type="button"
          onClick={onBackspace}
          className="h-12 flex-1 rounded-lg text-sm font-bold transition-all active:scale-95"
          style={{ border: '1px solid var(--border)', background: 'var(--surface-strong)', color: 'var(--text-dim)' }}
        >
          ⌫
        </button>
        <button
          type="button"
          disabled={!full}
          onClick={onSubmit}
          className={cn(
            'h-12 flex-[2] rounded-lg text-sm font-black uppercase tracking-[0.2em] transition-all',
            full ? 'text-black active:scale-95' : 'cursor-not-allowed'
          )}
          style={{
            background: full ? 'var(--accent)' : 'var(--surface-strong)',
            color: full ? '#020509' : 'var(--text-faint)',
            boxShadow: full ? '0 0 24px var(--glow-accent)' : undefined,
          }}
        >
          Send Echo
        </button>
      </div>
      {pulling !== null && (
        <p className="pt-1 text-center text-xs" style={{ color: 'var(--emerald)' }}>
          Vault slot {pulling + 1} armed — type a letter to place it into your guess
        </p>
      )}
    </div>
  );
}
