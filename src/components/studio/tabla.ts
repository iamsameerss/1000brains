// A soft tabla-like tap, synthesised with the Web Audio API (no sound files):
// a pitched membrane that bends down as it decays, plus a tiny click of noise.
let ctx: AudioContext | null = null;

/** Starts audio; call from a click so the browser allows it. */
export function enableTabla() {
  ctx ??= new AudioContext();
  void ctx.resume();
}

// A pentatonic-ish set of pitches, one per trait.
const NOTES = [294, 330, 370, 440, 494, 587, 660, 740, 880, 988];

export function playTabla(index: number) {
  if (!ctx || ctx.state !== "running") return;
  const now = ctx.currentTime;
  const freq = NOTES[index % NOTES.length];

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq * 1.25, now);
  osc.frequency.exponentialRampToValueAtTime(freq, now + 0.06);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.22, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.6);

  const noise = ctx.createBuffer(1, ctx.sampleRate * 0.03, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource();
  const ng = ctx.createGain();
  ng.gain.value = 0.05;
  src.buffer = noise;
  src.connect(ng).connect(ctx.destination);
  src.start(now);
}
