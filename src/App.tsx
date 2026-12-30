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
import { cn } from '@/lib/utils';

const TUTORIAL_KEY = 'boxedin-tutorial-done';
type Overlay = null | 'help' | 'difficulty';

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function App() {
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [state, dispatch] = useReducer(reducer, difficulty, initGame);
  const [stats, setStats] = useState<StatsRow | null>(null);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [tutorialOpen, setTutorialOpen] = useState(
    () => typeof localStorage !== 'undefined' && !localStorage.getItem(TUTORIAL_KEY)
  );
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
    setSavedPhase('playing');
    dispatch({ type: 'NEW_GAME', difficulty: d });
    setOverlay(null);
  };

  // Physical keyboard.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (state.finalSolveOpen || state.phase !== 'playing') return;
      if (e.key === 'Enter') {
        sfx.submit();
        dispatch({ type: 'SUBMIT' });
      } else if (e.key === 'Backspace') dispatch({ type: 'BACKSPACE' });
      else if (/^[a-zA-Z]$/.test(e.key)) {
        sfx.keyTap();
        dispatch({ type: 'TYPE', letter: e.key });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.finalSolveOpen, state.phase]);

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
        <header className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Logo size={30} className="shrink-0" style={{ color: 'var(--accent)' }} />
            <div>
              <h1 className="text-lg font-black leading-none tracking-[0.3em]" style={{ color: 'var(--text)' }}>
                BOXED IN
              </h1>
              <span className="text-[9px] font-bold uppercase tracking-[0.3em]" style={{ color: 'var(--text-faint)' }}>
                echoes in the dark
              </span>
            </div>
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
                className="h-3 w-1.5 rounded-sm transition-all"
                style={{ background: i < state.turnsLeft ? 'var(--accent)' : 'var(--surface-strong)' }}
              />
            ))}
            <span className="ml-1 text-xs font-bold" style={{ color: 'var(--text-dim)' }}>
              {state.turnsLeft}
            </span>
          </div>
        </div>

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
        <div className="mt-4 flex items-center justify-between gap-3">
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
          <Keyboard
            state={state}
            pulling={state.vaultPull}
            onLetter={(l) => {
              sfx.keyTap();
              dispatch({ type: 'TYPE', letter: l });
            }}
            onBackspace={() => dispatch({ type: 'BACKSPACE' })}
            onSubmit={() => {
              sfx.submit();
              dispatch({ type: 'SUBMIT' });
            }}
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

      <Tutorial
        open={tutorialOpen}
        onClose={() => {
          setTutorialOpen(false);
          localStorage.setItem(TUTORIAL_KEY, '1');
        }}
      />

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
