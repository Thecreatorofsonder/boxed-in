import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowRight, BarChart3, Bot, Check, Lock, Trophy } from 'lucide-react';
import { alternatives, emptyCommunity, summarize, type Community, type Round } from '../game/review';
import { DIFFICULTIES } from '../game/engine';
import { today } from '../game/daily';
import { supabase } from '../lib/supabase';
import type { useRounds } from '../lib/useRounds';

export type BotTab = 'overview' | 'round' | 'players' | 'coaching' | 'achievements' | 'account';
export const botTabs = {
  overview: 'Overview', round: 'Round review', players: 'Other players',
  coaching: 'Coaching', achievements: 'Achievements', account: 'Account',
};

export function botPath(tab: BotTab) {
  return tab === 'overview' ? '/boxbot' : `/boxbot/${tab}`;
}

export function BotPreview({ rounds, open }: { rounds: Round[]; open: () => void }) {
  const summary = summarize(rounds);
  return (
    <section className="bot-preview">
      <Bot size={27} aria-hidden="true" />
      <div>
        <h2>BoxBot</h2>
        <p>{rounds.length ? `${summary.wins} solved in ${rounds.length} recorded rounds. ${summary.tip}` : 'Review your rounds, see what other players guessed, and find your next move.'}</p>
      </div>
      <button className="bot-link" onClick={open}>Open BoxBot <ArrowRight size={16} /></button>
    </section>
  );
}

function Account({ account }: { account: ReturnType<typeof useRounds> }) {
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    const data = new FormData(event.currentTarget);
    const credentials = { email: String(data.get('email')), password: String(data.get('password')) };
    setBusy(true);
    setMessage('');
    try {
      const result = signup ? await supabase.auth.signUp(credentials) : await supabase.auth.signInWithPassword(credentials);
      setMessage(result.error ? result.error.message
        : result.data.session ? 'Signed in.' : 'Check your email to confirm your account, then sign in here.');
    } catch {
      setMessage('Account service is temporarily unavailable.');
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    setMessage('');
    try {
      const result = await supabase?.auth.signOut();
      if (result?.error) setMessage('Sign-out failed. Try again.');
      else account.clearPending();
    } catch {
      setMessage('Sign-out failed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return <section className="bot-panel">
    <h3>{account.session ? 'Your account' : signup ? 'Create an account' : 'Sign in'}</h3>
    <p>Save completed rounds across devices. Daily half guesses may appear in anonymous totals after the puzzle closes.</p>
    {account.session ? <>
      <p>Signed in as <strong>{account.session.user.email}</strong></p>
      <button className="bot-link" disabled={busy} onClick={signOut}>Sign out</button>
    </> : supabase ? <>
      <form className="bot-account" onSubmit={submit}>
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Password<input name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} minLength={6} required /></label>
        <button className="bot-link" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}</button>
      </form>
      <button className="bot-text-link" onClick={() => { setSignup(!signup); setMessage(''); }}>{signup ? 'Already have an account? Sign in' : 'New player? Create an account'}</button>
    </> : <p>Sign-in is temporarily unavailable. You can review your rounds for this visit.</p>}
    <p role="status">{message}</p>
  </section>;
}

function RoundReview({ round }: { round: Round }) {
  const rows = useMemo(() => alternatives(round), [round]);
  return <section className="bot-panel">
    <div className="bot-round-heading">
      <h3 className="bot-answer">{round.answer.slice(0, 3)}<span>{round.answer.slice(3)}</span></h3>
      <p>{round.outcome === 'won' ? 'Solved' : round.outcome === 'quit' ? 'Revealed' : 'Out of turns'} · {round.turns} turns used</p>
    </div>
    <h4>What BoxBot would have guessed</h4>
    <p>BoxBot looks for a word that splits the remaining possibilities by echo and exact letters. It uses the earlier feedback for each half.</p>
    {!rows.length ? <p>This round has no half guesses to compare.</p> : <table className="bot-table">
      <thead><tr><th>Your guess</th><th>BoxBot</th><th>Echo</th><th>Exact</th><th>Left to test</th></tr></thead>
      <tbody>{rows.map(({ guess, word, remaining }, index) => <tr key={index}>
        <th>{guess.word}<small>{guess.side}</small></th><td>{word || '—'}</td><td>{guess.echo}</td><td>{guess.exact}</td><td>{remaining}</td>
      </tr>)}</tbody>
    </table>}
    <h4>Try next time</h4>
    <p>{summarize([round]).tip}</p>
  </section>;
}

function Players({ round }: { round: Round | undefined }) {
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  const [choice, setChoice] = useState<string | null>(null);
  const dates = [...new Set([yesterday, ...(round?.dailyDate ? [round.dailyDate] : [])])];
  const date = dates.includes(choice ?? '') ? choice! : round?.dailyDate ?? yesterday;
  const [result, setResult] = useState<{ date: string; data: Community; error?: boolean }>();
  useEffect(() => {
    if (date >= today()) return;
    const controller = new AbortController();
    fetch(`/api/rounds?daily=${encodeURIComponent(date)}`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Unavailable');
        return response.json();
      })
      .then(data => setResult({ date, data }))
      .catch(() => { if (!controller.signal.aborted) setResult({ date, data: emptyCommunity, error: true }); });
    return () => controller.abort();
  }, [date]);
  const data = result?.date === date ? result.data : null;
  return <section className="bot-panel">
    <h3>What other players guessed</h3>
    <p>Half guesses from saved daily rounds. Counts show how many players tried each word on that side.</p>
    <label className="bot-picker">Daily puzzle<select value={date} onChange={event => setChoice(event.target.value)}>
      {dates.map(day => <option key={day} value={day}>{day}</option>)}
    </select></label>
    {date >= today() ? <p>Guesses become available after midnight UTC, once the daily puzzle closes.</p>
      : !data ? <p role="status">Loading player guesses…</p>
        : result?.error ? <p role="status">Player guesses are temporarily unavailable.</p>
          : !data.guesses.length ? <p>There are too few shared guesses for this puzzle yet.</p>
            : <><p><strong>{data.players}</strong> players saved a round.</p><table className="bot-table">
              <thead><tr><th>Guess</th><th>Half</th><th>Players</th></tr></thead>
              <tbody>{data.guesses.map(guess => <tr key={`${guess.side}-${guess.word}`}><th>{guess.word}</th><td>{guess.side}</td><td>{guess.players}</td></tr>)}</tbody>
            </table></>}
  </section>;
}

export default function BoxBot({ tab, navigate, account, latest, selected, select }: {
  tab: BotTab;
  navigate: (tab: BotTab) => void;
  account: ReturnType<typeof useRounds>;
  latest: Round | null;
  selected: string | null;
  select: (id: string) => void;
}) {
  const { rounds } = account;
  const summary = summarize(rounds);
  const reviews = latest && !rounds.some(round => round.id === latest.id) ? [latest, ...rounds] : rounds;
  const round = reviews.find(item => item.id === selected) ?? reviews[0];
  return <main className="bot-page">
    <section className="bot-hero">
      <div><h2>BoxBot</h2><p>Review your guesses and sharpen your next solve.</p></div>
      <Bot size={78} strokeWidth={1.25} aria-hidden="true" />
    </section>
    <nav className="bot-tabs" aria-label="BoxBot pages">
      {(Object.keys(botTabs) as BotTab[]).map(key => <a key={key} href={botPath(key)} aria-current={tab === key ? 'page' : undefined}
        onClick={event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          navigate(key);
        }}>{botTabs[key]}</a>)}
    </nav>
    {account.loading && <p role="status">Loading saved rounds…</p>}
    {account.error && <p role="status">Saved rounds could not sync. <button className="bot-text-link" onClick={account.retry}>Retry</button></p>}
    {tab === 'overview' && <>
      <section className="bot-panel">
        <h3><BarChart3 size={22} aria-hidden="true" /> {account.session ? 'Lifetime play' : 'This visit'}</h3>
        <dl className="bot-metrics">
          <div><dt>Rounds</dt><dd>{rounds.length}</dd></div><div><dt>Solved</dt><dd>{summary.wins}</dd></div>
          <div><dt>Avg. turns to solve</dt><dd>{summary.average}</dd></div>
        </dl>
        <p>{summary.tip}</p>
        {!account.session && <button className="bot-text-link" onClick={() => navigate('account')}>Sign in to save your rounds <ArrowRight size={15} /></button>}
      </section>
      <section className="bot-panel">
        <h3>Round history</h3>
        {reviews.length ? <ul className="bot-history">{reviews.map(item => <li key={item.id}>
          <button onClick={() => { select(item.id); navigate('round'); }}><strong>{item.answer}</strong><span>{item.dailyDate ?? DIFFICULTIES[item.difficulty].label} · {item.outcome === 'won' ? 'Solved' : item.outcome === 'quit' ? 'Revealed' : 'Out of turns'}</span><ArrowRight size={15} /></button>
        </li>)}</ul> : <p>Your completed puzzles appear here.</p>}
      </section>
    </>}
    {tab === 'round' && (round ? <>
      <label className="bot-picker">Round<select value={round.id} onChange={event => select(event.target.value)}>
        {reviews.map(item => <option key={item.id} value={item.id}>{item.answer} · {item.dailyDate ?? DIFFICULTIES[item.difficulty].label}</option>)}
      </select></label>
      <RoundReview round={round} />
    </> : <section className="bot-panel"><h3>Round review</h3><p>Finish a puzzle to see what BoxBot would have guessed.</p></section>)}
    {tab === 'players' && <Players round={round} />}
    {tab === 'coaching' && <section className="bot-panel">
      <h3>How to improve</h3>
      <p>{summary.tip}</p>
      {rounds.length > 0 && <ul className="bot-coaching">
        <li>You tested both halves in <strong>{summary.twoSides} of {rounds.length}</strong> rounds.</li>
        <li>You earned radar clues in <strong>{summary.radar} of {rounds.length}</strong> rounds.</li>
        <li>{summary.wins ? `Your solves took an average of ${summary.average} turns.` : 'Your first solve sets a baseline for the turns you use.'}</li>
      </ul>}
    </section>}
    {tab === 'achievements' && <section className="bot-panel">
      <h3><Trophy size={22} aria-hidden="true" /> Achievements</h3>
      <ul className="bot-awards">{summary.achievements.map(award => <li key={award.title} data-unlocked={award.unlocked}>
        {award.unlocked ? <Check size={21} aria-label="Unlocked" /> : <Lock size={19} aria-label="Locked" />}
        <div><strong>{award.title}</strong><p>{award.description}</p></div>
      </li>)}</ul>
    </section>}
    {tab === 'account' && <Account account={account} />}
  </main>;
}
