// Phonetic echo scoring for BOXED IN.
// Scores a 3-letter guess against a 3-letter secret half on two channels:
// vowel-class match (0-3) and tail/rhyme match (0-2).

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

// Loose vowel classes: letters that read as the same vowel sound in 3-letter words.
// e.g. "CAT/BAT" share class a; "TEN/BED" share e; "FIN/HIM" share i.
const VOWEL_CLASS: Record<string, number> = {
  A: 1,
  E: 2,
  I: 3,
  O: 4,
  C: 5,
  U: 5,
  Y: 3,
};

export function vowelClass(letter: string): number {
  return VOWEL_CLASS[letter.toUpperCase()] ?? 0;
}

// Tail (rhyme) families: endings that rhyme in 3-letter English words.
const TAIL_FAMILIES: Array<[RegExp, number]> = [
  [/CK$/, 1],
  [/K$/, 1],
  [/[S]S$/, 2],
  [/[F]F$/, 2],
  [/LL$/, 3],
  [/SS$/, 4],
  [/ZZ$/, 5],
  [/NG$/, 6],
  [/SH$/, 7],
  [/CH$/, 8],
  [/[TD]$/, 9],
  [/N[GT]$/, 9],
  [/[MB]$/, 10],
  [/G[S]$/, 11],
  [/[RV]E$/, 12],
  [/[TDP]$/, 9],
  [/ER$/, 13],
  [/OR$/, 13],
  [/AR$/, 13],
  [/X$/, 14],
  [/W[KN]$/, 15],
];

export function tailFamily(word: string): number {
  const w = word.toUpperCase();
  for (const [re, id] of TAIL_FAMILIES) {
    if (re.test(w)) return id;
  }
  return 0;
}

export interface EchoScore {
  total: number; // 0..5
  vowel: number; // 0..3
  tail: number; // 0..2
}

// Score guess against secret for one half. Total light threshold: 3+ = full light.
export function scoreEcho(guess: string, secret: string): EchoScore {
  const g = guess.toUpperCase();
  const s = secret.toUpperCase();

  // Vowel channel (0-3): middle letter class match is the strongest signal,
  // then any shared vowel class anywhere in the half.
  const gv = vowelClass(g[1]);
  const sv = vowelClass(s[1]);
  let vowel = 0;
  if (gv !== 0 && gv === sv) {
    vowel = 3;
  } else if (gv !== 0 || sv !== 0) {
    const gLetters = [vowelClass(g[0]), gv, vowelClass(g[2])].filter(Boolean);
    vowel = gLetters.includes(sv) ? 1 : 0;
  }

  // Tail channel (0-2): rhyme-ish ending + final-letter proximity.
  let tail = 0;
  if (tailFamily(g) !== 0 && tailFamily(g) === tailFamily(s)) tail = 2;
  else if (g[2] === s[2]) tail = 2;
  else if (
    tailFamily(g) === tailFamily(s) ||
    'AEOIUBYC'.includes(g[2]) === 'AEOIUBYC'.includes(s[2])
  ) {
    tail = 1;
  }

  return { total: Math.min(5, vowel + tail), vowel, tail };
}
