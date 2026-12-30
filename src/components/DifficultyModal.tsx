import { X } from 'lucide-react';
import { DIFFICULTIES, type Difficulty } from '@/game/engine';
import { cn } from '@/lib/utils';

interface Props {
  open: boolean;
  current: Difficulty;
  onPick: (d: Difficulty) => void;
  onClose: () => void;
}

const TIER_ORDER: Difficulty[] = [
  'extra-simple',
  'simple',
  'medium',
  'master',
  'extra-master',
];

export default function DifficultyModal({ open, current, onPick, onClose }: Props) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border p-6"
        style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2
            className="text-base font-bold uppercase tracking-[0.25em]"
            style={{ color: 'var(--accent)' }}
          >
            Choose your depth
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 transition hover:opacity-70"
            style={{ color: 'var(--text-dim)' }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-2">
          {TIER_ORDER.map((key) => {
            const d = DIFFICULTIES[key];
            const active = key === current;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onPick(key)}
                className={cn(
                  'w-full rounded-xl border p-3 text-left transition-all',
                  active ? 'ring-2' : 'hover:translate-x-1'
                )}
                style={{
                  borderColor: active ? 'var(--accent-border)' : 'var(--border)',
                  background: active ? 'var(--accent-soft)' : 'var(--surface)',
                  ...(active ? { ['--tw-ring-color' as string]: 'var(--accent-border)' } : {}),
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold" style={{ color: 'var(--text)' }}>
                    {d.label}
                  </span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                    style={{
                      background: key === 'medium' ? 'var(--amber-soft)' : 'var(--surface-strong)',
                      color: key === 'medium' ? 'var(--amber)' : 'var(--text-dim)',
                    }}
                  >
                    {key === 'medium' ? 'classic' : `${d.turns} turns`}
                  </span>
                </div>
                <div className="mt-0.5 text-xs" style={{ color: 'var(--text-dim)' }}>
                  {d.blurb}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
