import { useCallback, useEffect, useReducer, useState } from 'react';
import { Lightbulb, Shuffle, Target, HelpCircle, RotateCcw, Volume2, VolumeX, Sun, Moon, Layers, GraduationCap } from 'lucide-react';
import Logo from '@/components/Logo';
import BoardHalf from '@/components/BoardHalf';
import Keyboard from '@/components/Keyboard';
import Vault from '@/components/Vault';
import GuessLog from '@/components/GuessLog';
import FinalSolveModal from '@/components/FinalSolveModal';
import ResultOverlay from '@/components/ResultOverlay';
import Tutorial from '@/components/Tutorial';
import HelpModal from '@/components/HelpModal';
import DifficultyModal from '@/components/DifficultyModal';
import {
  initGame,
  reducer,
  DIFFICULTIES,
  type Difficulty,
  type Side,
} from '@/game/engine';
import { fetchStats, saveResult, type StatsRow } from '@/lib/supabase';
import { useTheme } from '@/lib/theme';
import { sfx, setMuted } from '@/lib/sound';
import { THREE_LETTER_SET } from '@/game/words';
import { cn } from '@/lib/utils';

const GUIDE_KEY = 'boxedin-guide-rounds';
const GUIDE_ROUNDS = 3;

function previousGuideRounds() {
  try {
    const count = Number(localStorage.getItem(GUIDE_KEY));
    return Number.isInteger(count) && count >= 0 ? Math.min(count, GUIDE_ROUNDS) : 0;
  } catch {
    return 0;
  }
}
type Overlay = null | 'help' | 'difficulty';

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function App() {
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [state, dispatch] = useReducer(reducer, difficulty, initGame);
  const [stats, setStats] = useState<StatsRow | null>(null);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [guideRound, setGuideRound] = useState(() => previousGuideRounds() + 1);
  const [guideDismissed, setGuideDismissed] = useState(false);
  const [rejectedGuess, setRejectedGuess] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(GUIDE_KEY, String(Math.min(guideRound, GUIDE_ROUNDS)));
    } catch {
      // The guide still works for the current visit.
    }
  }, [guideRound]);

  const [soundOn, setSoundOn] = useState(true);
  const [theme, toggleTheme] = useTheme();

  useEffect(() => setMuted(!soundOn), [soundOn]);

  const refreshStats = useCallback(() => {
    fetchStats().then(setStats);
  }, []);

  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  // Header stat chip: wins / played / streak, only when data exists.
  const statChip =
    stats && stats.games_played > 0 ? (
      <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-faint)' }}>
        {stats.wins}W · {stats.games_played}P
      </span>
    ) : null;

  const [savedPhase, setSavedPhase] = useState<string>('playing');
  useEffect(() => {
    if (state.phase !== 'playing' && savedPhase === 'playing') {
      setSavedPhase(state.phase);
      if (state.phase === 'won') sfx.win();
      else sfx.lose();
      saveResult({
        puzzle_date: today(),
        mode: state.difficulty,
        outcome: state.phase,
        turns_used: state.maxTurns - state.turnsLeft,
        score: state.phase === 'won' ? state.echoPulses : 0,
        answer: state.answer,
      }).then(refreshStats);
    }
  }, [state.phase, state.difficulty, state.answer, state.echoPulses, state.maxTurns, state.turnsLeft, savedPhase, refreshStats]);

  const newGame = (d: Difficulty = difficulty) => {
    setDifficulty(d);
    setGuideRound(round => Math.min(round + 1, GUIDE_ROUNDS + 1));
    setGuideDismissed(false);
    setRejectedGuess('');
    setSavedPhase('playing');
    dispatch({ type: 'NEW_GAME', difficulty: d });
    setOverlay(null);
  };

  const submitGuess = useCallback(() => {
    if (state.draft.length !== 3) return;
    if (!THREE_LETTER_SET.has(state.draft)) {
      setRejectedGuess(state.draft);
      return;
    }
    setRejectedGuess('');
    sfx.submit();
    dispatch({ type: 'SUBMIT' });
  }, [state.draft]);

  // Physical keyboard.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (state.finalSolveOpen || state.phase !== 'playing' || tutorialOpen || overlay) return;
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'Enter') {
        if (!(e.target instanceof HTMLButtonElement)) submitGuess();
      } else if (e.key === 'Backspace') dispatch({ type: 'BACKSPACE' });
      else if (/^[a-zA-Z]$/.test(e.key)) {
        if (e.target instanceof HTMLButtonElement) e.target.blur();
        sfx.keyTap();
        dispatch({ type: 'TYPE', letter: e.key });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.finalSolveOpen, state.phase, tutorialOpen, overlay, submitGuess]);

  const lastGuess = state.guesses[0];
  useEffect(() => {
    if (lastGuess) {
      sfx.echo(lastGuess.echo);
      if (lastGuess.exact > 0) sfx.vaultSave();
    }
  }, [lastGuess?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const lightPercent = Math.min(100, (state.echoPulses / 15) * 100);
  const cfg = DIFFICULTIES[difficulty];
  const shiftEnabled = state.shiftRound && state.guesses.length >= cfg.toggleUnlock;

  const sideRow = (side: Side) => (
    <BoardHalf
      state={state}
      side={side}
      isActive={state.activeSide === side && state.phase === 'playing'}
      onPick={() => dispatch({ type: 'SET_SIDE', side })}
    />
  );

  const iconBtn =
    'rounded-lg p-2 transition-all hover:scale-110';
  const iconBtnStyle = { color: 'var(--text-dim)' };

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
      <div
        className="pointer-events-none fixed inset-0 transition-opacity duration-1000"
        style={{
          background: 'radial-gradient(ellipse 80% 50% at 50% -10%, var(--accent-soft), transparent)',
          opacity: 0.4 + lightPercent / 130,
        }}
      />

      <div className="relative mx-auto flex min-h-screen max-w-2xl flex-col px-4 pb-8 pt-4">
        {/* Header */}
        <header className="masthead mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pb-2">
          <div className="flex items-center gap-2.5">
            <Logo size={36} className="shrink-0" />
            <h1 className="masthead-title whitespace-nowrap">Boxed In</h1>
          </div>
          <div className="flex items-center gap-1">
            <button type="button" className={iconBtn} style={iconBtnStyle} onClick={toggleTheme} aria-label="Toggle light mode">
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button type="button" className={iconBtn} style={iconBtnStyle} onClick={() => setSoundOn(!soundOn)} aria-label="Toggle sound">
              {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button type="button" className={iconBtn} style={iconBtnStyle} onClick={() => setOverlay('difficulty')} aria-label="Difficulty">
              <Layers size={18} />
            </button>
            <button type="button" className={iconBtn} style={iconBtnStyle} onClick={() => setTutorialOpen(true)} aria-label="Tutorial">
              <GraduationCap size={19} />
            </button>
            <button type="button" className={iconBtn} style={iconBtnStyle} onClick={() => setOverlay('help')} aria-label="Legend">
              <HelpCircle size={18} />
            </button>
            <button type="button" className={iconBtn} style={iconBtnStyle} onClick={() => newGame()} aria-label="Restart">
              <RotateCcw size={17} />
            </button>
          </div>
        </header>

        {/* Status strip */}
        <div className="mb-3 flex items-center justify-between rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
          <div className="flex items-center gap-3">
            <span
              className="cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-widest transition hover:opacity-80"
              style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
              onClick={() => setOverlay('difficulty')}
            >
              {cfg.label}
            </span>
            {statChip}
            <div className="flex items-center gap-1" title="Light energy">
              <Lightbulb size={13} style={{ color: 'var(--amber)' }} />
              <div className="h-1.5 w-14 overflow-hidden rounded-full" style={{ background: 'var(--surface-strong)' }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${lightPercent}%`, background: 'var(--amber)' }}
                />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5" title="Turns left">
            <Target size={13} style={{ color: 'var(--accent)' }} />
            {Array.from({ length: state.maxTurns }).map((_, i) => (
              <span
                key={i}
                className="hidden h-3 w-1.5 rounded-sm transition-all sm:inline-block"
                style={{ background: i < state.turnsLeft ? 'var(--accent)' : 'var(--surface-strong)' }}
              />
            ))}
            <span className="ml-1 text-xs font-bold" style={{ color: 'var(--text-dim)' }}>
              {state.turnsLeft} left
            </span>
          </div>
        </div>

        {guideRound <= GUIDE_ROUNDS && !guideDismissed && state.phase === 'playing' && (
          <aside
            aria-label="In-game tutorial"
            className="mb-3 rounded-r-lg border-l-2 px-3 py-2"
            style={{ borderColor: 'var(--amber)', background: 'var(--surface)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <h2 className="text-sm font-bold">Quick guide · Game {guideRound} of {GUIDE_ROUNDS}</h2>
              <div className="flex gap-3 text-xs font-semibold" style={{ color: 'var(--text-dim)' }}>
                <button type="button" className="py-1 underline" onClick={() => setGuideDismissed(true)}>Dismiss</button>
                <button type="button" className="py-1 underline" onClick={() => setGuideRound(GUIDE_ROUNDS + 1)}>Skip all tips</button>
              </div>
            </div>
            <p className="mt-1 text-sm" aria-live="polite" style={{ color: 'var(--text-dim)' }}>
              {!lastGuess
                ? 'Find the hidden six-letter word. Pick a half, type a real three-letter word, then press Send Echo.'
                : state.guesses.length === 1
                  ? 'Echo scores vowel and ending-sound similarity out of 5. Shadows show letter shapes. ▲ means later in the alphabet and ▼ means earlier.'
                  : state.guesses.every(guess => guess.side === lastGuess.side)
                    ? 'Try the other half for more clues. Exact matches can save letters in the Vault. Tap a saved letter, then press a letter key to place it.'
                    : 'Ready to name the whole word? Choose Final Solve. An incorrect answer costs one turn.'}
            </p>
          </aside>
        )}

        {/* Board */}
        <div className="flex gap-3">
          {sideRow('left')}
          {sideRow('right')}
        </div>

        {/* Slide toggle */}
        {state.shiftRound && (
          <button
            type="button"
            disabled={!shiftEnabled}
            onClick={() => {
              sfx.slide();
              dispatch({ type: 'TOGGLE_ORIENTATION' });
            }}
            className={cn(
              'mt-3 flex items-center justify-center gap-2 rounded-xl border py-2 text-xs font-bold uppercase tracking-[0.2em] transition-all',
              !shiftEnabled && 'cursor-not-allowed opacity-30'
            )}
            style={{
              borderColor: state.orientation ? 'var(--amber)' : 'var(--border)',
              background: state.orientation ? 'var(--amber-soft)' : 'var(--surface)',
              color: state.orientation ? 'var(--amber)' : 'var(--text-dim)',
            }}
          >
            <Shuffle size={14} />
            {shiftEnabled
              ? state.orientation
                ? 'Aligned: halves swapped — tap to restore'
                : 'Halves may be swapped — tap to slide'
              : `Slide unlocks after ${cfg.toggleUnlock} guesses`}
          </button>
        )}

        <div className="mt-3">
          <GuessLog state={state} />
        </div>

        {/* Vault + final solve */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <Vault state={state} onPull={(i) => {
            sfx.vaultPull();
            dispatch({ type: 'PULL_VAULT', index: i });
          }} />
          <button
            type="button"
            onClick={() => dispatch({ type: 'OPEN_FINAL' })}
            className="h-11 rounded-xl border px-4 text-xs font-black uppercase tracking-[0.2em] transition hover:scale-105"
            style={{ borderColor: 'var(--amber)', background: 'var(--amber-soft)', color: 'var(--amber)' }}
          >
            Final Solve
          </button>
        </div>

        <div className="mt-auto pt-5">
          <p className="mb-2 text-center text-xs" style={{ color: 'var(--text-dim)' }}>
            Guessing the <strong>{state.activeSide} half</strong> · {state.draft.length}/3 letters
            {' · '}Used keys disappear{cfg.freeVowels ? ', except vowels' : ''}
          </p>
          <p role="status" className="mb-2 text-center text-sm" style={{ color: 'var(--amber)' }}>
            {rejectedGuess && rejectedGuess === state.draft && 'That guess is outside the word list. Use Backspace to try another three-letter word.'}
          </p>
          <Keyboard
            state={state}
            pulling={state.vaultPull}
            onLetter={(l) => {
              sfx.keyTap();
              dispatch({ type: 'TYPE', letter: l });
            }}
            onBackspace={() => dispatch({ type: 'BACKSPACE' })}
            onSubmit={submitGuess}
          />
        </div>
      </div>

      {/* Overlays */}
      {state.finalSolveOpen && state.phase === 'playing' && (
        <FinalSolveModal
          state={state}
          onType={(l) => {
            sfx.keyTap();
            dispatch({ type: 'FINAL_TYPE', letter: l });
          }}
          onBackspace={() => dispatch({ type: 'FINAL_BACKSPACE' })}
          onSubmit={() => dispatch({ type: 'FINAL_SUBMIT' })}
          onClose={() => dispatch({ type: 'CLOSE_FINAL' })}
        />
      )}

      {state.phase !== 'playing' && (
        <ResultOverlay state={state} answer={state.answer} onNewGame={() => newGame()} />
      )}

      {tutorialOpen && <Tutorial open onClose={() => setTutorialOpen(false)} />}

      <HelpModal open={overlay === 'help'} onClose={() => setOverlay(null)} />

      <DifficultyModal
        open={overlay === 'difficulty'}
        current={difficulty}
        onPick={newGame}
        onClose={() => setOverlay(null)}
      />
    </div>
  );
}
