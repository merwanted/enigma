/**
 * Lightweight Web Audio mechanical sound synthesizer (zero external audio files).
 * Emulates Enigma key lever thud + brass rotor pawl click.
 */

let audioCtx = null;

function getCtx() {
  if (!audioCtx && typeof window !== 'undefined') {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) {
      try {
        audioCtx = new Ctx();
      } catch {
        return null;
      }
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playKeyClick(enabled = true, doubleStepped = false) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  // 1. Low mechanical key thud
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(155, now);
  osc.frequency.exponentialRampToValueAtTime(48, now + 0.045);

  gain.gain.setValueAtTime(0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
  };
  osc.start(now);
  osc.stop(now + 0.055);

  // 2. Crisp rotor ratchet click
  const rat = ctx.createOscillator();
  const ratGain = ctx.createGain();
  rat.type = 'square';
  rat.frequency.setValueAtTime(doubleStepped ? 1280 : 920, now + 0.008);
  rat.frequency.exponentialRampToValueAtTime(320, now + 0.028);

  ratGain.gain.setValueAtTime(0.05, now + 0.008);
  ratGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

  rat.connect(ratGain);
  ratGain.connect(ctx.destination);
  rat.onended = () => {
    rat.disconnect();
    ratGain.disconnect();
  };
  rat.start(now + 0.008);
  rat.stop(now + 0.032);
}

export function playDialClick(enabled = true) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(680, now);
  osc.frequency.exponentialRampToValueAtTime(240, now + 0.022);

  gain.gain.setValueAtTime(0.07, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
  };
  osc.start(now);
  osc.stop(now + 0.026);
}
