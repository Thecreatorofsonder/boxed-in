import { Lightbulb, Radar, ArrowUpRight, Package, Shuffle, Trophy } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
}

function Row({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <div
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
        style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
      >
        {icon}
      </div>
      <div>
        <div className="text-sm font-bold" style={{ color: 'var(--text)' }}>
          {title}
        </div>
        <div className="text-[13px] leading-relaxed" style={{ color: 'var(--text-dim)' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default function HelpModal({ open, onClose }: Props) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl border p-6"
        style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          className="mb-1 text-base font-bold uppercase tracking-[0.25em]"
          style={{ color: 'var(--accent)' }}
        >
          Legend
        </h2>
        <p className="mb-5 text-xs" style={{ color: 'var(--text-faint)' }}>
          How the dark speaks back to you.
        </p>

        <div className="space-y-4">
          <Row icon={<Lightbulb size={15} />} title="Silhouettes — faint letter shapes">
            A weak echo (1–2/5) reveals the <b>shape</b> of each hidden letter: tall
            (b, d, h, k, l, t), flat (a, c, e, m, n...) or hanging (g, j, p, q, y).
          </Row>
          <Row icon={<Radar size={15} />} title="▲ / ▼ Radar arrows — alphabet direction">
            A strong echo (3+/5) shows arrows on guessed slots. <b>▲</b> the hidden letter is
            LATER in the alphabet than your guess; <b>▼</b> it's earlier. Green cell = exact
            hit, no arrow needed.
          </Row>
          <Row icon={<ArrowUpRight size={15} />} title="♪ and ⌒ — your echo channels">
            Every guess scores <b>♪ vowel sound</b> + <b>⌒ rhyme</b>, shown as x/5. 0/5 is a
            wasted ping; strong echoes shine more light.
          </Row>
          <Row icon={<Package size={15} />} title="Vault — your letter bank">
            Exact-position letters are saved here (3 slots). Tap a vault letter, then type it
            into any guess. It vanishes after one use — exact hits are the only way to refill it.
          </Row>
          <Row icon={<Shuffle size={15} />} title="Slide toggle — swap the halves">
            In Master modes the halves may be dealt swapped (NET | PLA). Flip the toggle to
            align them before you commit your Final Solve.
          </Row>
          <Row icon={<Trophy size={15} />} title="Final Solve — win the round">
            Type the complete 6-letter word any time. A failed solve costs one turn, so use it
            when the picture is nearly complete.
          </Row>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 h-11 w-full rounded-lg text-sm font-bold uppercase tracking-widest text-black transition hover:brightness-110"
          style={{ background: 'var(--accent)' }}
        >
          Back to the dark
        </button>
      </div>
    </div>
  );
}
