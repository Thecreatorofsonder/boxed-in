// Synthesized sound effects for Boxed In (Web Audio, no asset files).
let ctx: AudioContext | null = null;
let muted = false;

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function setMuted(value: boolean) {
  muted = value;
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType,
  gain: number,
  delay = 0,
  slideTo?: number
) {
  const ac = audio();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const vol = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  vol.gain.setValueAtTime(0.0001, start);
  vol.gain.exponentialRampToValueAtTime(gain, start + 0.015);
  vol.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(vol).connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

export const sfx = {
  keyTap() {
    if (muted) return;
    tone(320 + Math.random() * 60, 0.06, 'triangle', 0.05);
  },
  submit() {
    if (muted) return;
    tone(220, 0.12, 'sine', 0.08);
  },
  // Echo returns: pitch rises with the score — a strong hit "sings".
  echo(score: number) {
    if (muted) return;
    if (score <= 0) {
      tone(160, 0.25, 'sine', 0.06, 0, 90); // dying sonar ping
      return;
    }
    const base = 260 + score * 90;
    tone(base, 0.18, 'sine', 0.09);
    if (score >= 3) {
      tone(base * 1.5, 0.22, 'sine', 0.07, 0.1);
      tone(base * 2, 0.3, 'sine', 0.05, 0.2);
    }
  },
  vaultSave() {
    if (muted) return;
    tone(660, 0.1, 'triangle', 0.08, 0);
    tone(990, 0.16, 'triangle', 0.07, 0.09);
  },
  vaultPull() {
    if (muted) return;
    tone(520, 0.12, 'triangle', 0.07, 0, 700);
  },
  slide() {
    if (muted) return;
    tone(200, 0.18, 'sawtooth', 0.04, 0, 420);
  },
  win() {
    if (muted) return;
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'sine', 0.1, i * 0.13));
  },
  lose() {
    if (muted) return;
    tone(300, 0.5, 'sine', 0.09, 0, 80);
    tone(150, 0.6, 'sine', 0.07, 0.1, 60);
  },
};
