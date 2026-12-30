import { cn } from '@/lib/utils';
import type { GameState } from '@/game/engine';
import { Vault as VaultIcon } from 'lucide-react';

interface Props {
  state: GameState;
  onPull: (index: number) => void;
}

export default function Vault({ state, onPull }: Props) {
  return (
    <div className="flex items-center gap-3">
      <span
        className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.25em]"
        style={{ color: 'var(--text-faint)' }}
      >
        <VaultIcon size={13} />
        Vault
      </span>
      <div className="flex gap-2">
        {state.vault.map((slot, i) => {
          const armed = state.vaultPull === i;
          return (
            <button
              key={i}
              type="button"
              disabled={!slot.letter}
              onClick={() => onPull(i)}
              className={cn(
                'flex h-11 w-11 items-center justify-center rounded-xl text-xl font-black transition-all duration-200',
                slot.letter ? 'active:scale-90' : 'cursor-default'
              )}
              style={{
                border: `1px solid ${slot.letter ? 'var(--emerald-border)' : 'var(--border)'}`,
                background: slot.letter ? 'var(--emerald-soft)' : 'transparent',
                color: slot.letter ? 'var(--emerald)' : 'transparent',
                borderStyle: slot.letter ? 'solid' : 'dashed',
                boxShadow: armed ? '0 0 20px var(--glow-emerald)' : slot.letter ? '0 0 12px var(--glow-emerald)' : undefined,
                animation: armed ? 'sonar-ping 0.9s ease-out infinite' : undefined,
              }}
            >
              {slot.letter ?? '·'}
            </button>
          );
        })}
      </div>
    </div>
  );
}
