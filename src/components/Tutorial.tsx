import { useState } from 'react';
import Logo from './Logo';

interface Props {
  open: boolean;
  onClose: () => void;
}

// Big friendly letter cells used in the tutorial art.
function Cell({
  letter,
  tone,
  badge,
  small,
}: {
  letter: string;
  tone: 'dim' | 'accent' | 'emerald' | 'amber';
  badge?: string;
  small?: boolean;
}) {
  const map = {
    dim: { border: 'var(--border)', bg: 'var(--surface)', color: 'var(--text-faint)' },
    accent: { border: 'var(--accent-border)', bg: 'var(--accent-soft)', color: 'var(--accent)' },
    emerald: { border: 'var(--emerald-border)', bg: 'var(--emerald-soft)', color: 'var(--emerald)' },
    amber: { border: 'var(--amber)', bg: 'var(--amber-soft)', color: 'var(--amber)' },
  }[tone];
  return (
    <div
      className={`relative flex items-center justify-center rounded-xl border font-black ${
        small ? 'h-10 w-9 text-lg' : 'h-14 w-12 text-2xl'
      }`}
      style={{ borderColor: map.border, background: map.bg, color: map.color }}
    >
      {letter}
      {badge && (
        <span className="absolute -top-2.5 -right-1 text-xs" style={{ color: 'var(--amber)' }}>
          {badge}
        </span>
      )}
    </div>
  );
}

const STEPS = [
  {
    title: 'A word is hiding',
    plain: 'Think of a 6-letter word like PLANET. Cut it in the middle. Both halves are hidden — that is your target.',
    art: (
      <div className="flex items-center justify-center gap-2">
        {[...Array(3)].map((_, i) => (
          <Cell key={`l${i}`} letter="?" tone="dim" />
        ))}
        <div className="h-8 w-px" style={{ background: 'var(--border-strong)' }} />
        {[...Array(3)].map((_, i) => (
          <Cell key={`r${i}`} letter="?" tone="dim" />
        ))}
      </div>
    ),
  },
  {
    title: 'Guess 3-letter words',
    plain: 'Tap LEFT or RIGHT, then type any real 3-letter word — like CAT — and press ECHO. It is like shouting into the dark and waiting for the sound to bounce back.',
    art: (
      <div className="flex items-center justify-center gap-2">
        <Cell letter="C" tone="accent" />
        <Cell letter="A" tone="accent" />
        <Cell letter="T" tone="accent" />
        <span className="mx-1 text-2xl" style={{ color: 'var(--accent)' }}>
          )
        </span>
        {[...Array(3)].map((_, i) => (
          <Cell key={i} letter="?" tone="dim" />
        ))}
      </div>
    ),
  },
  {
    title: 'The echo gives clues',
    plain: (
      <>
        <span className="block mb-2">
          Your guess gets a score out of 5. The higher the score, the more you see:
        </span>
        <span className="block">
          <b style={{ color: 'var(--text)' }}>Shape shadows</b> — how tall each hidden letter is.
        </span>
        <span className="block">
          <b style={{ color: 'var(--amber)' }}>▲ / ▼</b> — the hidden letter comes later ▲ or
          earlier ▼ in the alphabet than your guess.
        </span>
      </>
    ),
    art: (
      <div className="flex items-center justify-center gap-2">
        <Cell letter="C" tone="accent" badge="▲" />
        <Cell letter="A" tone="accent" badge="▼" />
        <Cell letter="T" tone="accent" badge="▲" />
        <span className="ml-2 text-sm font-bold" style={{ color: 'var(--amber)' }}>
          4/5
        </span>
      </div>
    ),
  },
  {
    title: 'Green = money in the bank',
    plain: 'Guess a letter in the exact right spot and it turns green and jumps into the VAULT. Vault letters can be reused in any later guess — super handy when the keyboard starts running empty.',
    art: (
      <div className="flex items-center justify-center gap-3">
        <Cell letter="P" tone="emerald" />
        <Cell letter="L" tone="emerald" />
        <Cell letter="A" tone="emerald" />
        <span className="text-xl" style={{ color: 'var(--emerald)' }}>
          →
        </span>
        <div className="flex gap-1">
          {['P', '·', '·'].map((c, i) => (
            <Cell key={i} letter={c} tone={c === 'P' ? 'emerald' : 'dim'} small />
          ))}
        </div>
      </div>
    ),
  },
  {
    title: 'Then name that word',
    plain: 'Any time you feel ready, hit FINAL SOLVE and type the whole 6-letter word. Right = you win. Wrong = you lose a turn, so make it count!',
    art: (
      <div className="flex items-center justify-center gap-1.5">
        {['P', 'L', 'A', 'N', 'E', 'T'].map((c, i) => (
          <Cell key={i} letter={c} tone={i < 3 ? 'accent' : 'amber'} />
        ))}
      </div>
    ),
  },
];

export default function Tutorial({ open, onClose }: Props) {
  const [step, setStep] = useState(0);
  if (!open) return null;
  const last = step === STEPS.length - 1;
  const s = STEPS[step];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 backdrop-blur">
      <div
        className="w-full max-w-md rounded-2xl border p-6"
        style={{ background: 'var(--bg-elevated)', borderColor: 'var(--accent-border)' }}
      >
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo size={20} style={{ color: 'var(--accent)' }} />
            <span
              className="text-[10px] font-black uppercase tracking-[0.3em]"
              style={{ color: 'var(--text-faint)' }}
            >
              How to play · {step + 1}/{STEPS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-bold uppercase tracking-widest transition hover:opacity-70"
            style={{ color: 'var(--text-faint)' }}
          >
            Skip
          </button>
        </div>

        {/* Art zone, fixed height so nothing jumps */}
        <div className="mb-6 flex min-h-[76px] items-center rounded-xl border p-3" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
          <div className="w-full">{s.art}</div>
        </div>

        <h2 className="mb-2 font-display text-2xl font-extrabold" style={{ color: 'var(--text)' }}>
          {s.title}
        </h2>
        <p className="text-[15px] leading-relaxed" style={{ color: 'var(--text-dim)' }}>
          {s.plain}
        </p>

        <div className="mt-6 flex items-center justify-between">
          <div className="flex gap-1.5">
            {STEPS.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setStep(i)}
                className="h-2 rounded-full transition-all"
                style={{
                  width: i === step ? 22 : 8,
                  background: i === step ? 'var(--accent)' : 'var(--surface-strong)',
                }}
                aria-label={`Step ${i + 1}`}
              />
            ))}
          </div>
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: 'var(--text-faint)' }}
            >
              Back
            </button>
          )}
          <button
            type="button"
            onClick={() => (last ? onClose() : setStep(step + 1))}
            className="h-11 rounded-xl px-6 text-sm font-black uppercase tracking-widest text-black transition hover:brightness-110"
            style={{ background: 'var(--accent)' }}
          >
            {last ? "Let's play" : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}
