// A soft tabla-like tap, synthesised with the Web Audio API (no sound files):
// a pitched membrane that bends down as it decays, plus a tiny click of noise.
//
// Sound is on by default (the visitor can turn it off; that choice is kept in
// localStorage). Browsers only allow audio after a click, tap or key press, so
// the first such gesture anywhere on the page "wakes" it.
import { useSyncExternalStore } from "react";

const KEY = "tabla";
let ctx: AudioContext | null = null;
let awake = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function wake() {
  try {
    ctx ??= new AudioContext();
    void ctx.resume().then(() => {
      awake = ctx?.state === "running";
      emit();
    });
  } catch {
    // No Web Audio: stay silent.
  }
}

function listenForGesture() {
  const once = () => {
    for (const type of ["pointerdown", "keydown", "touchstart"]) window.removeEventListener(type, once);
    wake();
  };
  for (const type of ["pointerdown", "keydown", "touchstart"]) window.addEventListener(type, once, { passive: true });
  return once;
}

/** Whether sound is on, and whether the browser has let it play yet. */
export function useTabla() {
  const on = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      if (listeners.size === 1 && !awake) listenForGesture();
      return () => listeners.delete(l);
    },
    () => localStorage.getItem(KEY) !== "off",
    () => true,
  );
  const ready = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => awake,
    () => false,
  );
  const toggle = () => {
    localStorage.setItem(KEY, on ? "off" : "on");
    if (!on) wake();
    emit();
  };
  return { on, ready, toggle };
}

// A pentatonic-ish set of pitches, one per trait.
const NOTES = [294, 330, 370, 440, 494, 587, 660, 740, 880, 988];

export function playTabla(index: number) {
  if (!ctx || ctx.state !== "running" || localStorage.getItem(KEY) === "off") return;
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
