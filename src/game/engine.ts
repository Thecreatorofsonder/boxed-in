import { ANSWERS, EASY_ANSWERS, THREE_LETTER_SET } from './words';
import { scoreEcho } from './phonetics';

export type Side = 'left' | 'right';
export type Difficulty = 'extra-simple' | 'simple' | 'medium' | 'master' | 'extra-master';

export interface DifficultyConfig {
  key: Difficulty;
  label: string;
  blurb: string;
  turns: number;
  shiftChance: number; // probability the halves are dealt swapped
  freeVowels: boolean; // vowel keys are not consumed
  preVault: boolean; // start with one letter per half pre-vaulted
  startLit: boolean; // silhouettes visible from the start
  refundMaxEcho: number; // guesses at or below this echo cost no turn
  toggleUnlock: number; // guesses needed before the slide toggle unlocks
}

export const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  'extra-simple': {
    key: 'extra-simple',
    label: 'Extra Simple',
    blurb: '12 turns · free vowels · starter hints · gentle misses refunded',
    turns: 12,
    shiftChance: 0,
    freeVowels: true,
    preVault: true,
    startLit: true,
    refundMaxEcho: 2,
    toggleUnlock: 99,
  },
  simple: {
    key: 'simple',
    label: 'Simple',
    blurb: '10 turns · free vowels · common words',
    turns: 10,
    shiftChance: 0,
    freeVowels: true,
    preVault: false,
    startLit: false,
    refundMaxEcho: 0,
    toggleUnlock: 99,
  },
  medium: {
    key: 'medium',
    label: 'Medium',
    blurb: '9 turns · the standard Boxed In round',
    turns: 9,
    shiftChance: 0,
    freeVowels: false,
    preVault: false,
    startLit: false,
    refundMaxEcho: 0,
    toggleUnlock: 99,
  },
  master: {
    key: 'master',
    label: 'Master',
    blurb: '8 turns · halves may be swapped',
    turns: 8,
    shiftChance: 0.5,
    freeVowels: false,
    preVault: false,
    startLit: false,
    refundMaxEcho: 0,
    toggleUnlock: 2,
  },
  'extra-master': {
    key: 'extra-master',
    label: 'Extra Master',
    blurb: '6 turns · swapped halves · slide unlocked from turn one',
    turns: 6,
    shiftChance: 1,
    freeVowels: false,
    preVault: false,
    startLit: false,
    refundMaxEcho: 0,
    toggleUnlock: 0,
  },
};

export type Silhouette = 'tall' | 'flat' | 'hang';

export interface Radar {
  letter: string;
  dir: 'up' | 'down'; // up = secret letter is later in alphabet
}

export interface HalfState {
  lit: boolean; // full light (echo >= 3)
  halfLit: boolean; // silhouette visible (echo >= 1 or startLit)
  silhouette: Silhouette[];
  radar: (Radar | null)[]; // latest deduction per slot (once fully lit)
}

export interface GuessRecord {
  id: number;
  side: Side;
  word: string;
  echo: number;
  vowel: number;
  tail: number;
  exact: number;
  refunded: boolean;
  orientation?: boolean;
}

export interface VaultSlot {
  letter: string | null;
}

export type Phase = 'playing' | 'won' | 'lost' | 'quit';

export interface GameState {
  difficulty: Difficulty;
  answer: string; // 6 letters, canonical PLA|NET order
  swap: boolean; // was this round dealt with swapped halves?
  shiftRound: boolean; // show the slide toggle at all
  orientation: boolean; // player's current slide alignment
  phase: Phase;
  turnsLeft: number;
  maxTurns: number;
  available: Record<string, true>;
  vault: VaultSlot[];
  halves: { left: HalfState; right: HalfState };
  guesses: GuessRecord[];
  activeSide: Side;
  draft: string;
  vaultPull: number | null;
  usedPulls: string[];
  finalSolve: string;
  finalSolveOpen: boolean;
  echoPulses: number;
  solveAttempts: number;
  nextId: number;
}

export const VAULT_SIZE = 3;
export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

const TALL = new Set(['B', 'D', 'F', 'H', 'K', 'L', 'T']);
const HANG = new Set(['G', 'J', 'P', 'Q', 'Y']);
export function silhouetteOf(letter: string): Silhouette {
  if (TALL.has(letter)) return 'tall';
  if (HANG.has(letter)) return 'hang';
  return 'flat';
}

function dealWord(difficulty: Difficulty): { answer: string; swap: boolean } {
  const cfg = DIFFICULTIES[difficulty];
  const pool = difficulty === 'extra-simple' || difficulty === 'simple' ? EASY_ANSWERS : ANSWERS;
  const answer = pool[Math.floor(Math.random() * pool.length)];
  const swap = Math.random() < cfg.shiftChance;
  return { answer, swap };
}

// The half physically dealt on this side of the board.
export function dealtHalf(answer: string, swap: boolean, side: Side): string {
  const a = answer.slice(0, 3);
  const b = answer.slice(3);
  if (!swap) return side === 'left' ? a : b;
  return side === 'left' ? b : a;
}

// The half the player's guesses and lights apply to, given their alignment.
export function targetFor(answer: string, swap: boolean, orientation: boolean, side: Side): string {
  const first = answer.slice(0, 3);
  const second = answer.slice(3);
  const dealt = dealtHalf(answer, swap, side);
  const aligned = orientation !== swap;
  if (!aligned) return dealt;
  return dealt === first ? second : first;
}

function emptyVault(): VaultSlot[] {
  return [0, 1, 2].map(() => ({ letter: null }));
}

function firstEmptyVault(vault: VaultSlot[]): number {
  for (let i = 0; i < vault.length; i++) if (!vault[i].letter) return i;
  return -1;
}

function freshHalf(): HalfState {
  return { lit: false, halfLit: false, silhouette: [], radar: [null, null, null] };
}

export function initGame(difficulty: Difficulty = 'medium', dailyAnswer?: string): GameState {
  const cfg = DIFFICULTIES[difficulty];
  const { answer, swap } = dailyAnswer ? { answer: dailyAnswer, swap: false } : dealWord(difficulty);
  const available: Record<string, true> = {};
  for (let i = 0; i < 26; i++) available[String.fromCharCode(65 + i)] = true;

  const halves = { left: freshHalf(), right: freshHalf() };
  if (cfg.startLit) {
    halves.left = {
      ...halves.left,
      halfLit: true,
      silhouette: dealtHalf(answer, swap, 'left').split('').map(silhouetteOf),
    };
    halves.right = {
      ...halves.right,
      halfLit: true,
      silhouette: dealtHalf(answer, swap, 'right').split('').map(silhouetteOf),
    };
  }

  const vault = emptyVault();
  if (cfg.preVault) {
    vault[0] = { letter: answer[0] };
    vault[1] = { letter: answer[3] };
  }

  return {
    difficulty,
    answer,
    swap,
    shiftRound: swap,
    orientation: false,
    phase: 'playing',
    turnsLeft: cfg.turns,
    maxTurns: cfg.turns,
    available,
    vault,
    halves,
    guesses: [],
    activeSide: 'left',
    draft: '',
    vaultPull: null,
    usedPulls: [],
    finalSolve: '',
    finalSolveOpen: false,
    echoPulses: 0,
    solveAttempts: 0,
    nextId: 1,
  };
}

export type Action =
  | { type: 'TYPE'; letter: string }
  | { type: 'BACKSPACE' }
  | { type: 'SUBMIT' }
  | { type: 'SET_SIDE'; side: Side }
  | { type: 'PULL_VAULT'; index: number }
  | { type: 'CANCEL_PULL' }
  | { type: 'TOGGLE_ORIENTATION' }
  | { type: 'OPEN_FINAL' }
  | { type: 'CLOSE_FINAL' }
  | { type: 'FINAL_TYPE'; letter: string }
  | { type: 'FINAL_BACKSPACE' }
  | { type: 'FINAL_SUBMIT' }
  | { type: 'QUIT' }
  | { type: 'NEW_GAME'; difficulty?: Difficulty; dailyAnswer?: string };

function lightHalf(half: HalfState, target: string, guess: string, echo: number): HalfState {
  const silhouette = half.silhouette.length
    ? half.silhouette
    : target.split('').map(silhouetteOf);
  const radar = half.radar.slice();
  if (echo >= 3) {
    for (let i = 0; i < 3; i++) {
      if (guess[i] === target[i]) continue;
      radar[i] = {
        letter: guess[i],
        dir: guess[i] < target[i] ? 'up' : 'down',
      };
    }
  }
  return {
    lit: half.lit || echo >= 3,
    halfLit: half.halfLit || echo >= 1,
    silhouette: echo >= 1 ? silhouette : half.silhouette,
    radar,
  };
}

export function reducer(state: GameState, action: Action): GameState {
  if (action.type === 'NEW_GAME') return initGame(action.difficulty ?? state.difficulty, action.dailyAnswer);
  if (state.phase !== 'playing') return state;

  const cfg = DIFFICULTIES[state.difficulty];

  switch (action.type) {
    case 'QUIT':
      return { ...state, phase: 'quit', finalSolveOpen: false };

    case 'SET_SIDE':
      return { ...state, activeSide: action.side, draft: '', vaultPull: null };

    case 'TYPE': {
      const letter = action.letter.toUpperCase();
      if (state.draft.length >= 3) return state;
      if (state.vaultPull !== null) {
        const vault = state.vault.map((s) => ({ ...s }));
        const pulled = vault[state.vaultPull].letter;
        if (!pulled) return { ...state, vaultPull: null };
        vault[state.vaultPull] = { letter: null };
        return {
          ...state,
          vault,
          vaultPull: null,
          draft: state.draft + pulled,
          usedPulls: [...state.usedPulls, pulled],
        };
      }
      if (!state.available[letter]) return state;
      // Free-vowel difficulties never consume vowels from the keyboard.
      if (!(cfg.freeVowels && VOWELS.includes(letter))) {
        const available = { ...state.available };
        delete available[letter];
        return { ...state, available, draft: state.draft + letter };
      }
      return { ...state, draft: state.draft + letter };
    }

    case 'BACKSPACE': {
      if (!state.draft) return state;
      const last = state.draft[state.draft.length - 1];
      if (state.usedPulls.includes(last)) {
        const usedPulls = state.usedPulls.slice();
        usedPulls.splice(usedPulls.lastIndexOf(last), 1);
        const vault = state.vault.map((s) => ({ ...s }));
        const idx = firstEmptyVault(vault);
        if (idx >= 0) vault[idx] = { letter: last };
        return { ...state, draft: state.draft.slice(0, -1), vault, usedPulls };
      }
      if (cfg.freeVowels && VOWELS.includes(last)) {
        return { ...state, draft: state.draft.slice(0, -1) };
      }
      const available = { ...state.available, [last]: true as const };
      return { ...state, draft: state.draft.slice(0, -1), available };
    }

    case 'SUBMIT': {
      if (state.draft.length !== 3) return state;
      const word = state.draft;
      if (!THREE_LETTER_SET.has(word)) return state;

      const side = state.activeSide;
      const target = targetFor(state.answer, state.swap, state.orientation, side);
      const { total, vowel, tail } = scoreEcho(word, target);

      const vault = state.vault.map((s) => ({ ...s }));
      let exact = 0;
      for (let i = 0; i < 3; i++) {
        if (word[i] === target[i]) {
          exact++;
          const idx = firstEmptyVault(vault);
          if (idx >= 0) vault[idx] = { letter: word[i] };
        }
      }

      const refunded = total <= cfg.refundMaxEcho && exact === 0;

      const halves = { ...state.halves };
      halves[side] = lightHalf(state.halves[side], target, word, total);

      const turnsLeft = refunded ? state.turnsLeft : state.turnsLeft - 1;
      const record: GuessRecord = {
        id: state.nextId,
        side,
        word,
        echo: total,
        vowel,
        tail,
        exact,
        refunded,
        orientation: state.orientation,
      };

      return {
        ...state,
        vault,
        halves,
        guesses: [record, ...state.guesses],
        nextId: state.nextId + 1,
        draft: '',
        echoPulses: state.echoPulses + total,
        turnsLeft,
        phase: turnsLeft <= 0 ? 'lost' : 'playing',
      };
    }

    case 'PULL_VAULT': {
      if (!state.vault[action.index]?.letter) return state;
      if (state.draft.length >= 3) return state;
      return { ...state, vaultPull: state.vaultPull === action.index ? null : action.index };
    }

    case 'CANCEL_PULL':
      return { ...state, vaultPull: null };

    case 'TOGGLE_ORIENTATION':
      if (!state.shiftRound) return state;
      return { ...state, orientation: !state.orientation, draft: '', vaultPull: null };

    case 'OPEN_FINAL':
      return { ...state, finalSolveOpen: true, finalSolve: '', draft: '' };

    case 'CLOSE_FINAL':
      return { ...state, finalSolveOpen: false, finalSolve: '' };

    case 'FINAL_TYPE': {
      if (!state.finalSolveOpen) return state;
      const letter = action.letter.toUpperCase();
      if (state.finalSolve.length >= 6) return state;
      if (state.available[letter]) {
        return {
          ...state,
          available: (() => {
            const a = { ...state.available };
            delete a[letter];
            return a;
          })(),
          finalSolve: state.finalSolve + letter,
        };
      }
      const idx = state.vault.findIndex((s) => s.letter === letter);
      if (idx >= 0) {
        const vault = state.vault.map((s) => ({ ...s }));
        vault[idx] = { letter: null };
        return {
          ...state,
          vault,
          finalSolve: state.finalSolve + letter,
          usedPulls: [...state.usedPulls, letter],
        };
      }
      return state;
    }

    case 'FINAL_BACKSPACE': {
      if (!state.finalSolve) return state;
      const last = state.finalSolve[state.finalSolve.length - 1];
      if (state.usedPulls.includes(last)) {
        const usedPulls = state.usedPulls.slice();
        usedPulls.splice(usedPulls.lastIndexOf(last), 1);
        const vault = state.vault.map((s) => ({ ...s }));
        const idx = firstEmptyVault(vault);
        if (idx >= 0) vault[idx] = { letter: last };
        return {
          ...state,
          finalSolve: state.finalSolve.slice(0, -1),
          vault,
          usedPulls,
        };
      }
      return {
        ...state,
        finalSolve: state.finalSolve.slice(0, -1),
        available: { ...state.available, [last]: true as const },
      };
    }

    case 'FINAL_SUBMIT': {
      if (!state.finalSolveOpen || state.finalSolve.length !== 6) return state;
      const attempt = state.finalSolve.toUpperCase();
      const win = attempt === state.answer;
      const turnsLeft = win ? state.turnsLeft : state.turnsLeft - 1;
      return {
        ...state,
        solveAttempts: state.solveAttempts + 1,
        phase: win ? 'won' : turnsLeft <= 0 ? 'lost' : 'playing',
        finalSolveOpen: false,
        turnsLeft,
        finalSolve: win ? attempt : '',
      };
    }

    default:
      return state;
  }
}
