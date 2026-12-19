"use client";

// Page changes as a film cut: a dark leader wipes across and the new page is
// revealed behind it. Lives in the root layout (which persists), so it runs on
// navigation only, never on the first load. Off in the admin and under reduced motion.
import { useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

export function FilmCut() {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(pathname);
  const [cuts, setCuts] = useState(0);
  // Adjusting state during render when the path changes (no effect needed).
  if (shown !== pathname) {
    setShown(pathname);
    setCuts((n) => n + 1);
  }
  if (cuts === 0 || reduced || pathname.startsWith("/admin")) return null;
  return (
    <motion.div
      key={cuts}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center bg-film"
      initial={{ clipPath: "inset(0 0 0 0)" }}
      animate={{ clipPath: "inset(0 0 0 100%)" }}
      transition={{ duration: 0.55, ease: [0.65, 0, 0.35, 1], delay: 0.05 }}
    >
      <span className="-rotate-6 font-hand text-5xl font-bold text-[#f1e6d2]/70">cut!</span>
    </motion.div>
  );
}
