import { NORMALIZED_ANSWERS } from './words';

export function today() {
  return new Date().toISOString().slice(0, 10);
}

// Visit every answer before repeating.
const dailyWords = [...NORMALIZED_ANSWERS];
let dailySeed = 20835;
for (let i = dailyWords.length - 1; i > 0; i--) {
  dailySeed = (Math.imul(dailySeed, 1664525) + 1013904223) >>> 0;
  const j = dailySeed % (i + 1);
  [dailyWords[i], dailyWords[j]] = [dailyWords[j], dailyWords[i]];
}

export function dailyAnswer(date: string) {
  return dailyWords[Math.floor(Date.parse(date) / 86_400_000) % dailyWords.length];
}
