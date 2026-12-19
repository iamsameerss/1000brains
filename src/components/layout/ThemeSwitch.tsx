"use client";

// Source: Arc UI "theme-switch" (free tier), https://uiarc.dev/components/theme-switch,
// via the platform design system. Licence: MIT. Adapted: next-themes, our Button,
// CSS for the icon swap, and a "reveal" where the new theme grows out of the
// button as a circle (View Transitions API; a plain swap where unsupported or
// under reduced motion). Styles: .theme-icon / [data-theme-reveal] in globals.css.
import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { type MouseEvent, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark";
const subscribeNoop = () => () => {};

/** The latest page transition, so an interrupted one doesn't clean up after it. */
let current: ViewTransition | undefined;
/** The theme that transition is heading to. */
let pending: Theme | undefined;

export function ThemeSwitch({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const [animate, setAnimate] = useState(false);

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const shown: Theme = pending ?? (root.classList.contains("dark") ? "dark" : "light");
    const next: Theme = shown === "dark" ? "light" : "dark";
    setAnimate(true);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !document.startViewTransition) {
      setTheme(next);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.style.setProperty("--theme-x", `${x}px`);
    root.style.setProperty("--theme-y", `${y}px`);
    root.style.setProperty("--theme-r", `${radius}px`);
    root.dataset.themeReveal = "";

    pending = next;
    const transition = document.startViewTransition(() => {
      flushSync(() => setTheme(next));
    });
    const cleanUp = () => {
      if (current !== transition) return;
      pending = undefined;
      delete root.dataset.themeReveal;
    };
    current = transition;
    transition.finished.then(cleanUp, cleanUp);
  }

  const label = mounted ? `Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode` : "Switch theme";
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn("text-foreground/75 hover:text-accent", className)}
      data-animate={animate ? "" : undefined}
      aria-label={label}
      title={label}
      onClick={handleClick}
    >
      <span className="grid place-items-center" aria-hidden>
        <SunIcon className="theme-icon theme-icon-sun" />
        <MoonIcon className="theme-icon theme-icon-moon" />
      </span>
    </Button>
  );
}
