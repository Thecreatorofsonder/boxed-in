import type { GameState, Side } from '@/game/engine';
import { dealtHalf, silhouetteOf, type Silhouette } from '@/game/engine';
import { cn } from '@/lib/utils';

interface Props {
  state: GameState;
  side: Side;
  isActive: boolean;
  onPick: () => void;
}

function SilhouetteBar({ shape, revealed }: { shape: Silhouette; revealed: boolean }) {
  return (
    <div
      className={cn(
        'w-full self-end rounded-sm transition-all duration-700',
        revealed ? 'opacity-100' : 'opacity-0'
      )}
      style={{
        height: shape === 'tall' ? 26 : shape === 'hang' ? 24 : 16,
        background: `linear-gradient(to top, var(--silhouette), transparent)`,
        boxShadow: revealed ? '0 0 10px var(--silhouette)' : 'none',
      }}
    />
  );
}

export default function BoardHalf({ state, side, isActive, onPick }: Props) {
  const half = state.halves[side];
  const dealt = dealtHalf(state.answer, state.swap, side);
  const draft = isActive ? state.draft : '';
  const pulling = isActive && state.vaultPull !== null;

  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={isActive}
      className={cn(
        'relative min-w-0 flex-1 rounded-2xl border p-2 sm:p-3.5 text-left transition-all duration-300',
        isActive ? 'shadow-lg' : 'hover:-translate-y-0.5'
      )}
      style={{
        background: 'var(--surface)',
        borderColor: isActive ? 'var(--accent-border)' : 'var(--border)',
        boxShadow: isActive ? `0 0 30px var(--glow-accent)` : undefined,
      }}
    >
      <div className="mb-2 flex items-center justify-between">
        <span
          className="text-[10px] font-bold uppercase tracking-[0.25em]"
          style={{ color: isActive ? 'var(--accent)' : 'var(--text-faint)' }}
        >
          {side} half{isActive && ' · active'}
        </span>
        {half.lit && (
          <span
            className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest"
            style={{ color: 'var(--amber)' }}
          >
            <span
              className="h-1.5 w-1.5 animate-pulse rounded-full"
              style={{ background: 'var(--amber)' }}
            />
            lit
          </span>
        )}
        {!half.lit && half.halfLit && (
          <span
            className="text-[10px] font-bold uppercase tracking-widest"
            style={{ color: 'var(--text-faint)' }}
          >
            half-lit
          </span>
        )}
      </div>

      <div className="flex gap-2">
        {[0, 1, 2].map((i) => {
          const radar = half.radar[i];
          const draftLetter = draft[i];
          const exact = draftLetter && half.lit && dealt[i] === draftLetter;
          const showLetter = draftLetter ?? radar?.letter ?? null;
          return (
            <div
              key={i}
              className={cn(
                'relative flex h-20 w-14 flex-col justify-end overflow-hidden rounded-xl border transition-all duration-300'
              )}
              style={{
                borderColor: exact
                  ? 'var(--emerald-border)'
                  : radar
                    ? 'var(--amber-soft)'
                    : 'var(--border)',
                background: exact ? 'var(--emerald-soft)' : 'var(--surface)',
                boxShadow: exact ? '0 0 20px var(--glow-emerald)' : undefined,
              }}
            >
              <div className="absolute inset-x-2 top-2 flex h-10 flex-col justify-end">
                <SilhouetteBar
                  shape={silhouetteOf(dealt[i])}
                  revealed={half.halfLit || half.lit}
                />
              </div>

              {radar && (
                <div
                  className="absolute right-1 top-1 text-[11px] font-black"
                  style={{ color: radar.dir === 'up' ? 'var(--accent)' : 'var(--amber)' }}
                  title={`guessed ${radar.letter}: hidden letter is ${
                    radar.dir === 'up' ? 'later' : 'earlier'
                  } in the alphabet`}
                >
                  {radar.dir === 'up' ? '▲' : '▼'}
                </div>
              )}

              <div
                className={cn(
                  'pb-1 text-center text-2xl font-bold transition-colors',
                  !showLetter && 'text-transparent'
                )}
                style={{ color: exact ? 'var(--emerald)' : 'var(--text)' }}
              >
                {showLetter ?? '·'}
              </div>
            </div>
          );
        })}
      </div>

      {pulling && (
        <div
          className="mt-2 text-[11px] font-medium"
          style={{ color: 'var(--emerald)' }}
        >
          Placing vaulted letter — type it below
        </div>
      )}
    </button>
  );
}
