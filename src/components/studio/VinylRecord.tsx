"use client";

// A record on a turntable. Tap it and it plays a short tabla theka (synthesised,
// see tabla.ts) with the bols popping up as they sound. It spins slowly on its
// own, fast while playing, and stands still under reduced motion.
import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import { playTabla, useTabla } from "@/components/studio/tabla";

// Teentaal's first beats: dha dhin dhin dha | dha dhin dhin dha | na tin tin na...
const THEKA: [bol: string, note: number][] = [
  ["dha", 0], ["dhin", 3], ["dhin", 3], ["dha", 0],
  ["dha", 0], ["dhin", 3], ["dhin", 3], ["dha", 0],
  ["na", 5], ["tin", 7], ["tin", 7], ["na", 5],
  ["ta", 4], ["dhin", 3], ["dhin", 3], ["dha", 0],
];
const BEAT_MS = 230;

export function VinylRecord({ title = "1000 brains", side = "Side A · Rhythm" }: { title?: string; side?: string }) {
  const tabla = useTabla();
  const [playing, setPlaying] = useState(false);
  const [bol, setBol] = useState<{ text: string; id: number } | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const play = () => {
    timers.current.forEach(clearTimeout);
    setPlaying(true);
    timers.current = THEKA.map(([text, note], i) =>
      window.setTimeout(() => {
        playTabla(note);
        setBol({ text, id: i });
      }, i * BEAT_MS),
    );
    timers.current.push(window.setTimeout(() => { setPlaying(false); setBol(null); }, THEKA.length * BEAT_MS + 300));
  };

  return (
    <div className="relative mx-auto aspect-[1.15] w-full max-w-md lg:mr-0">
      {/* Plinth */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#c9a27a] to-[#8f6a47] shadow-[0_30px_60px_var(--shadow-color)] dark:from-[#5b4330] dark:to-[#3a2a1c]">
        <span className="absolute right-5 bottom-5 flex gap-2" aria-hidden>
          <span className="size-3 rounded-full bg-black/30" />
          <span className={cn("size-3 rounded-full", playing ? "bg-[#7cf29a] shadow-[0_0_8px_#7cf29a]" : "bg-black/30")} />
        </span>
      </div>

      <button
        type="button"
        onClick={play}
        aria-label={`Play a tabla theka${tabla.on ? "" : " (sound is off)"}`}
        className="group absolute top-[8%] left-[6%] aspect-square w-[72%] rounded-full outline-none focus-visible:ring-4 focus-visible:ring-ring"
      >
        <span data-playing={playing ? "" : undefined} className="vinyl-disc vinyl-grooves absolute inset-0 rounded-full shadow-[0_8px_20px_rgba(0,0,0,0.45)]">
          <span className="vinyl-shine absolute inset-0 rounded-full" />
          {/* Label */}
          <span className="absolute inset-[33%] grid place-items-center rounded-full bg-accent text-center text-white">
            <span className="leading-none">
              <span className="block font-hand text-[clamp(0.9rem,2.6vw,1.35rem)] font-bold">{title}</span>
              <span className="mt-0.5 block font-mono text-[0.45rem] tracking-[0.18em] uppercase opacity-80">{side}</span>
            </span>
            <span className="absolute size-2 rounded-full bg-[#141210]" />
          </span>
        </span>
        {/* The bol being played */}
        {bol && (
          <span key={bol.id} className="bol-pop pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 font-hand text-4xl font-bold text-accent [text-shadow:0_2px_0_var(--background)]">
            {bol.text}
          </span>
        )}
      </button>

      {/* Tone arm */}
      <span
        aria-hidden
        className="vinyl-arm absolute top-[10%] right-[9%] h-[62%] w-3 origin-[50%_6%]"
        style={{ rotate: playing ? "24deg" : "4deg" }}
      >
        <span className="absolute top-0 left-1/2 size-9 -translate-x-1/2 rounded-full bg-[#d9d4cc] shadow-md dark:bg-[#8c867d]" />
        <span className="absolute top-4 left-1/2 h-[88%] w-1.5 -translate-x-1/2 rounded-full bg-[#e8e3db] dark:bg-[#a7a196]" />
        <span className="absolute bottom-0 left-1/2 h-6 w-4 -translate-x-1/2 rounded-sm bg-[#2b2724]" />
      </span>

      <button
        type="button"
        onClick={tabla.toggle}
        aria-pressed={tabla.on}
        className="absolute right-4 bottom-12 flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1 font-mono text-[0.6rem] tracking-wider text-white uppercase hover:bg-black/40"
      >
        {tabla.on ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
        {tabla.on ? "sound on" : "sound off"}
      </button>
    </div>
  );
}
