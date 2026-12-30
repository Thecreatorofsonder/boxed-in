import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import type { GameState } from '@/game/engine';

interface Props {
  state: GameState;
  onType: (letter: string) => void;
  onBackspace: () => void;
  onSubmit: () => void;
  onClose: () => void;
}

export default function FinalSolveModal({ state, onType, onBackspace, onSubmit, onClose }: Props) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div
        className="w-full max-w-md rounded-2xl border p-6"
        style={{ background: 'var(--bg-elevated)', borderColor: 'var(--accent-border)', boxShadow: '0 0 60px var(--glow-accent)' }}
      >
        <div className="mb-1 flex items-center justify-between">
          <h2
            className="text-sm font-black uppercase tracking-[0.25em]"
            style={{ color: 'var(--accent)' }}
          >
            Final Solve
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-2 py-1 transition hover:opacity-70"
            style={{ color: 'var(--text-faint)' }}
          >
            ✕
          </button>
        </div>
        <p className="mb-5 text-xs" style={{ color: 'var(--text-dim)' }}>
          Type the complete 6-letter word. A failed solve costs a turn.
        </p>

        <div className="mb-5 flex justify-center gap-2">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className={cn(
                'flex h-16 w-12 items-center justify-center rounded-xl text-2xl font-bold',
              )}
              style={{
                border: `1px solid ${state.finalSolve[i] ? 'var(--accent-border)' : 'var(--border)'}`,
                background: state.finalSolve[i] ? 'var(--accent-soft)' : 'var(--surface)',
                color: 'var(--text)',
              }}
            >
              {state.finalSolve[i] ?? '·'}
            </div>
          ))}
        </div>

        <input
          ref={ref}
          value={state.finalSolve}
          onChange={(e) => {
            const v = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
            const cur = state.finalSolve;
            if (v.length > cur.length) onType(v.slice(-1));
            else if (v.length < cur.length) onBackspace();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && state.finalSolve.length === 6) onSubmit();
            if (e.key === 'Escape') onClose();
          }}
          className="sr-only"
          aria-label="Final solve input"
        />

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onBackspace}
            className="h-12 flex-1 rounded-xl transition hover:opacity-80"
            style={{ border: '1px solid var(--border)', color: 'var(--text-dim)' }}
          >
            ⌫
          </button>
          <button
            type="button"
            disabled={state.finalSolve.length !== 6}
            onClick={onSubmit}
            className={cn(
              'h-12 flex-[2] rounded-xl text-sm font-black uppercase tracking-[0.2em] transition-all',
              state.finalSolve.length !== 6 && 'cursor-not-allowed'
            )}
            style={{
              background: state.finalSolve.length === 6 ? 'var(--accent)' : 'var(--surface-strong)',
              color: state.finalSolve.length === 6 ? '#020509' : 'var(--text-faint)',
              boxShadow: state.finalSolve.length === 6 ? '0 0 24px var(--glow-accent)' : undefined,
            }}
          >
            Solve
          </button>
        </div>

        <p className="mt-3 text-center text-[11px]" style={{ color: 'var(--text-faint)' }}>
          Vault letters work here too — they vanish on use.
        </p>
      </div>
    </div>
  );
}
