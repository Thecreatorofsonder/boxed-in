# Project memory

## Product intent & audience

- **Boxed In** — a daily-style word puzzle game (Vite + React). A random 6-letter word is split into two hidden 3-letter halves; players type valid 3-letter words to deduce and eventually solve the full word.
- Audience: word-game/puzzle players who enjoy deduction mechanics (Wordle-adjacent). Solo, casual sessions; turn counts vary by difficulty (6–12).
- Core loop complete and verified (typecheck, lint, build pass): pick a half → type a 3-letter word → Echo → get feedback → Final Solve the 6-letter word.
- Recent expansion round added sound, theming, difficulty tiers, richer tutorial, and branding (build passes).

## Brand personality & voice

- "Echolocation" theme: sonar/radar metaphors throughout (Echo button, sonar-ping Vault, radar arrows, "echoes in the dark" tagline).
- UI copy: concise, playful, slightly mysterious.
- Logo: boxed square broken by a sonar pulse; matching favicon.

## Visual design & UX direction

- Dark "pitch-dark sonar" aesthetic with glowing cards, rounded cells, ambient glow that brightens with echo energy; slide-in animations in guess log; sonar-ping animation on the Vault. Light "daylight sonar" mode toggle (sun/moon icon) persists.
- Fonts: **Bricolage Grotesque** for headings (distinctive, hand-set character), **Outfit** for body — chosen specifically to avoid the AI-default Space Grotesk (user dislikes generic AI fonts).
- Glyph feedback: ♪ vowel class, ⌒ rhyme/tail, ▲/▼ radar arrows, silhouettes for letter shapes, green glow for exact-position matches.
- Shrinking on-screen keyboard central; typed letters vanish permanently (restored on backspace before submit).
- Overlays for Final Solve and win/lose; slide toggle for Shift mode after two guesses.
- New Legend screen (question-mark icon) plus plain-language win/lose and guess-log explanations.
- 5-step illustrated tutorial (big letter-tile art, one idea per step) auto-plays on first visit; replayable via graduation-cap icon.
- Static `dist/` output; deployable to Netlify/Cloudflare Pages.

## Decisions, constraints & rationale

- Tech: JSX, Tailwind, React hooks, lucide-react icons; no extra UI/icon packages. `@/` alias for `src/` imports. Google-font pairing swapped in per user request.
- Sound effects synthesized in-code (no audio files): key taps, pitch-rising echo pings, Vault sparkle, slide whoosh, win/lose jingles; header speaker icon mutes.
- Curated 6-letter word lists; easy modes draw from a friendlier subset. Guesses validated as real 3-letter words.
- Scoring 0–5 per channel; 0/5 refunds turn; 1–2 reveal silhouettes; 3+ also reveal radar arrows.
- The Vault: exact matches auto-save to 3 slots; tap + type pulls letter in; letter consumed after use.
- Shift mode halves may be swapped; Final Solve checks player's alignment.
- Difficulty tiers: Extra Simple (12 turns, free vowels, starter hints, refunded gentle misses), Simple (10, free vowels), Medium (9 — classic), Master (8, swapped), Extra Master (6, always swapped).
- Failed Final Solve costs a turn.
- Stats in `game_results` table (wins/best/streak); intentionally public — no personal data; renders only when DB active; game works without it. No authentication exists; never store secrets/personal data there.
- Balance mitigations for vowel starvation: turn refunds, Vault, free vowels on easy tiers.

## Open questions & assumptions

- Playtest feedback needed on echo-score tuning per difficulty tier.
- Is vowel-starvation balance acceptable, or should free vowels extend to more tiers?
- Word lists still small for replayability — expand or randomize source?
- Stats are per-device (no identity) — keep, or add lightweight identity later?