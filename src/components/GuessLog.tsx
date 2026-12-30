import type { GameState, GuessRecord } from '@/game/engine';

interface Props {
  state: GameState;
}

function GuessRow({ g }: { g: GuessRecord }) {
  return (
    <div
      className="rise-in flex items-center justify-between rounded-lg border px-3 py-1.5 text-xs"
      style={{
        borderColor: g.refunded ? 'var(--border)' : 'var(--border-strong)',
        background: 'var(--surface)',
        color: g.refunded ? 'var(--text-faint)' : 'var(--text-dim)',
      }}
    >
      <span className="flex items-center gap-2">
        <span
          className="inline-block w-12 rounded px-1 text-center font-black tracking-widest"
          style={{
            background: g.side === 'left' ? 'var(--accent-soft)' : 'var(--amber-soft)',
            color: g.side === 'left' ? 'var(--accent)' : 'var(--amber)',
          }}
        >
          {g.side === 'left' ? 'L' : 'R'}·{g.word}
        </span>
        {g.refunded && <span className="italic">too faint — turn refunded</span>}
      </span>
      <span className="flex items-center gap-1.5 font-mono text-[10px]" style={{ color: 'var(--text-dim)' }}>
        <span title="vowel match">♪{g.vowel}</span>
        <span title="rhyme match">⌒{g.tail}</span>
        <span
          title="exact hits"
          style={{ color: g.exact > 0 ? 'var(--emerald)' : 'var(--text-faint)', fontWeight: 700 }}
        >
          ●{g.exact}
        </span>
        <span
          title="echo total"
          className="ml-1 rounded px-1.5 py-0.5 font-black"
          style={{
            background: g.echo >= 3 ? 'var(--amber-soft)' : g.echo >= 1 ? 'var(--accent-soft)' : 'var(--surface-strong)',
            color: g.echo >= 3 ? 'var(--amber)' : g.echo >= 1 ? 'var(--accent)' : 'var(--text-faint)',
          }}
        >
          {g.echo}/5
        </span>
      </span>
    </div>
  );
}

export default function GuessLog({ state }: Props) {
  const rows = state.guesses.slice(0, 4);
  if (!rows.length) return null;
  return (
    <div className="space-y-1">
      {rows.map((g) => (
        <GuessRow key={g.id} g={g} />
      ))}
    </div>
  );
}
