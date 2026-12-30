// Curated answer list: common 6-letter words whose halves are guessable
// 3-letter words or strong trigrams. Every answer must survive the loop.
export const ANSWERS: string[] = [
  'PLANET', // PLA | NET
  'CABINS', // CAB | INS
  'MAPPED', // MAP | PED
  'SILVER', // SIL | VER
  'GARDEN', // GAR | DEN
  'WINTER', // WIN | TER
  'LETTER', // LET | TER
  'BASKET', // BAS | KET
  'MEMBER', // MEM | BER
  'DONKEY', // DON | KEY
  'FROZEN', // FRO | ZEN
  'MARKET', // MAR | KET
  'LUMBER', // LUM | BER
  'CAMERA', // CAM | ERA
  'JUNGLE', // JUN | GLE
  'RECENT', // REC | ENT
  'TENDON', // TEN | DON
  'BUTTER', // BUT | TER
  'MATTER', // MAT | TER
  'PENCIL', // PEN | CIL
  'ROBOTS', // ROB | OTS
  'SUNSET', // SUN | SET
  'TICKET', // TIC | KET
  'VORTEX', // VOR | TEX
  'WALRUS', // WAL | RUS
  'ZEPHYR', // ZEP | HYR
  'BOUNTY', // BOU | NTY
  'CANDLE', // CAN | DLE
  'DYNAMO', // DYN | AMO
  'FUNGUS', // FUN | GUS
  'HAMMER', // HAM | MER
  'IGLOOS', // IGL | OOS
  'KETTLE', // KET | TLE
];

// Only true 6-letter entries survive; defensive filter for future edits.
export const NORMALIZED_ANSWERS: string[] = Array.from(
  new Set(
    ANSWERS.map((w) => w.toUpperCase()).filter((w) => w.length === 6 && /^[A-Z]{6}$/.test(w))
  )
);

// Extra pool of very common 3-letter-friendly words for the easier tiers.
// Halves here are almost all real words (PLA, NET, SUN...), which makes the
// deduction gentler.
export const EASY_ANSWERS: string[] = Array.from(
  new Set(
    [
      'PLANET', 'SUNSET', 'LETTER', 'BUTTER', 'MATTER', 'BASKET', 'MARKET', 'TICKET',
      'GARDEN', 'WINTER', 'SILVER', 'HAMMER', 'CANDLE', 'JUNGLE', 'CAMERA', 'MEMBER',
    ]
      .map((w) => w.toUpperCase())
      .filter((w) => w.length === 6)
  )
);

// Guessable 3-letter word list (dictionary). Compact but broad enough that
// phonetic exploration is always possible.
export const THREE_LETTER_WORDS: string[] = [
  'ACE', 'ACT', 'ADD', 'AGE', 'AGO', 'AID', 'AIL', 'AIM', 'AIR', 'ALL', 'AND', 'ANT', 'ANY',
  'APE', 'APT', 'ARC', 'ARE', 'ARM', 'ART', 'ASH', 'ASK', 'ATE', 'AWE', 'AXE', 'BAD', 'BAG',
  'BAN', 'BAR', 'BAT', 'BAY', 'BED', 'BEE', 'BEG', 'BET', 'BIB', 'BIG', 'BIT', 'BOB', 'BOG',
  'BOO', 'BOP', 'BOX', 'BOY', 'BUD', 'BUG', 'BUN', 'BUS', 'BUT', 'BUY', 'CAB', 'CAD', 'CAM',
  'CAN', 'CAP', 'CAR', 'CAT', 'CAW', 'COD', 'COG', 'CON', 'COO', 'COP', 'COT', 'COW', 'COY',
  'CRY', 'CUB', 'CUE', 'CUP', 'CUT', 'DAB', 'DAD', 'DAM', 'DAY', 'DEN', 'DEW', 'DID', 'DIE',
  'DIG', 'DIM', 'DIN', 'DIP', 'DOE', 'DOG', 'DOT', 'DRY', 'DUB', 'DUD', 'DUE', 'EAR', 'EAT',
  'EBB', 'EEL', 'EGG', 'EGO', 'ELF', 'ELK', 'ELM', 'EMU', 'END', 'ERA', 'ERR', 'EVE', 'EWE',
  'EYE', 'FAB', 'FAD', 'FAN', 'FAR', 'FAT', 'FAX', 'FED', 'FEE', 'FEW', 'FEZ', 'FIB', 'FIG',
  'FIN', 'FIR', 'FIT', 'FIX', 'FLY', 'FOB', 'FOG', 'FOP', 'FOR', 'FOX', 'FRY', 'FUN', 'FUR',
  'GAB', 'GAG', 'GAP', 'GAS', 'GEL', 'GEM', 'GET', 'GIG', 'GIN', 'GNU', 'GOB', 'GOD', 'GOO',
  'GOT', 'GUM', 'GUN', 'GUT', 'GUY', 'GYM', 'HAD', 'HAM', 'HAS', 'HAT', 'HAW', 'HAY', 'HEM',
  'HEN', 'HER', 'HEW', 'HEX', 'HID', 'HIM', 'HIP', 'HIS', 'HIT', 'HOB', 'HOE', 'HOG', 'HOP',
  'HOT', 'HOW', 'HUB', 'HUE', 'HUG', 'HUM', 'HUT', 'ICE', 'ICY', 'ILK', 'ILL', 'INK', 'INN',
  'ION', 'IRE', 'IRK', 'ITS', 'IVY', 'JAB', 'JAM', 'JAR', 'JAW', 'JAY', 'JET', 'JIG', 'JOB',
  'JOY', 'JUG', 'JUT', 'KEG', 'KEN', 'KEY', 'KID', 'KIN', 'KIT', 'LAB', 'LAD', 'LAG', 'LAP',
  'LAW', 'LAX', 'LAY', 'LEA', 'LED', 'LEE', 'LEG', 'LET', 'LID', 'LIE', 'LIP', 'LIT', 'LOG',
  'LOT', 'LOW', 'LUG', 'MAD', 'MAN', 'MAP', 'MAR', 'MAW', 'MAX', 'MAY', 'MEN', 'MET', 'MEW',
  'MID', 'MIX', 'MOB', 'MOD', 'MOM', 'MOP', 'MOW', 'MUD', 'MUG', 'MUM', 'NAB', 'NAG', 'NAP',
  'NET', 'NEW', 'NIB', 'NIL', 'NIP', 'NIT', 'NOD', 'NOR', 'NOT', 'NOW', 'NUB', 'NUN', 'NUT',
  'OAK', 'OAR', 'OAT', 'ODD', 'ODE', 'OFF', 'OFT', 'OHM', 'OIL', 'OLD', 'ONE', 'OPT', 'ORB',
  'ORE', 'OUR', 'OUT', 'OWE', 'OWL', 'OWN', 'PAD', 'PAL', 'PAN', 'PAP', 'PAT', 'PAW', 'PAY',
  'PEA', 'PEG', 'PEN', 'PEP', 'PER', 'PET', 'PEW', 'PIE', 'PIG', 'PIN', 'PIT', 'PLY', 'POD',
  'POP', 'POT', 'POW', 'PRO', 'PUB', 'PUG', 'PUN', 'PUP', 'PUT', 'RAG', 'RAM', 'RAN', 'RAP',
  'RAT', 'RAW', 'RAY', 'RED', 'REF', 'REV', 'RIB', 'RID', 'RIG', 'RIM', 'RIP', 'ROB', 'ROD',
  'ROE', 'ROT', 'ROW', 'RUB', 'RUE', 'RUG', 'RUM', 'RUN', 'RUT', 'RYE', 'SAC', 'SAD', 'SAG',
  'SAP', 'SAT', 'SAW', 'SAY', 'SEA', 'SEE', 'SET', 'SEW', 'SHE', 'SHY', 'SIN', 'SIP', 'SIR',
  'SIS', 'SIT', 'SKY', 'SKI', 'SLY', 'SOB', 'SOD', 'SON', 'SOW', 'SOY', 'SPA', 'SPY', 'STY',
  'SUB', 'SUE', 'SUM', 'SUN', 'TAB', 'TAG', 'TAN', 'TAP', 'TAR', 'TAX', 'TEA', 'TEN', 'THE',
  'THY', 'TIC', 'TIE', 'TIN', 'TIP', 'TOE', 'TOG', 'TON', 'TOO', 'TOP', 'TOT', 'TOW', 'TOY',
  'TRY', 'TUB', 'TUG', 'TUX', 'TWO', 'URN', 'USE', 'VAN', 'VAT', 'VET', 'VEX', 'VIA', 'VIE',
  'VOW', 'WAD', 'WAG', 'WAR', 'WAS', 'WAX', 'WAY', 'WEB', 'WED', 'WEE', 'WET', 'WHO', 'WHY',
  'WIG', 'WIN', 'WIT', 'WOE', 'WOK', 'WON', 'WOO', 'WOW', 'YAK', 'YAM', 'YAP', 'YAW', 'YEA',
  'YEN', 'YES', 'YET', 'YOU', 'ZAG', 'ZAP', 'ZED', 'ZEE', 'ZEN', 'ZIG', 'ZIP', 'ZOO',
];

export const THREE_LETTER_SET: Set<string> = new Set(
  THREE_LETTER_WORDS.map((w) => w.toUpperCase())
);
