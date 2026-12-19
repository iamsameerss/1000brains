"use client";

// Header pattern: Arc UI "site-header" (free tier), https://uiarc.dev/components/blocks/site-header,
// via the platform design system. Licence: MIT. Adapted: a floating pill that turns
// glassy once the page scrolls, a highlight that glides to the hovered or current
// link, and a full-height shadcn Sheet for the mobile menu.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Brain, Menu } from "lucide-react";
import { NAV_ITEMS, type INavigationItem } from "@/types";
import { cn } from "@/lib/utils";
import { SPRING } from "@/components/motion/tokens";
import { ThemeSwitch } from "@/components/layout/ThemeSwitch";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

interface DBSettings {
  logoText?: string;
}

/** Solid past the threshold, clear again only near the top, so it never flickers at the edge. */
function useScrolled(threshold = 16) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled((was) => window.scrollY > (was ? threshold / 2 : threshold));
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [threshold]);
  return scrolled;
}

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** "1000brains" → ["1000", "brains"]; "Foo Bar" → ["Foo", "Bar"]. */
function splitLogo(text: string): [string, string] {
  const space = text.indexOf(" ");
  if (space !== -1) return [text.slice(0, space), text.slice(space + 1)];
  if (text.toLowerCase().startsWith("1000")) return ["1000", text.slice(4)];
  return [text, ""];
}

export function Logo({ text, className }: { text: string; className?: string }) {
  const [prefix, suffix] = splitLogo(text);
  return (
    <Link href="/" className={cn("group flex items-center gap-2 text-foreground", className)}>
      <span className="grid size-9 place-items-center rounded-full bg-accent/10 text-accent ring-1 ring-accent/20 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-105">
        <Brain className="size-5" />
      </span>
      <span className="font-heading text-lg font-bold tracking-tight">
        {prefix}
        {suffix && <span className="text-accent">{suffix}</span>}
      </span>
    </Link>
  );
}

export default function Navbar({ navigation, settings }: { navigation: INavigationItem[]; settings: DBSettings | null }) {
  const pathname = usePathname();
  const scrolled = useScrolled();
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  // Close the mobile menu on navigation (state adjusted during render, not in an effect).
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  const items = navigation.length > 0 ? navigation : NAV_ITEMS;
  const logoText = settings?.logoText || "1000brains";
  const current = items.find((item) => isActive(pathname, item.href))?.href ?? null;
  const highlighted = hovered ?? current;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-5">
      <div
        className={cn(
          "mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-full border px-3 pl-4 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 md:h-16",
          scrolled
            ? "border-card-border bg-background/75 shadow-[0_8px_30px_var(--shadow-color)] backdrop-blur-xl"
            : "border-transparent bg-transparent",
        )}
      >
        <Logo text={logoText} />

        <nav aria-label="Main" className="hidden lg:block" onPointerLeave={() => setHovered(null)}>
          <ul className="flex items-center gap-0.5">
            {items.map((item) => {
              const active = item.href === current;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onPointerEnter={() => setHovered(item.href)}
                    onFocus={() => setHovered(item.href)}
                    onBlur={() => setHovered(null)}
                    className={cn(
                      "relative isolate flex h-10 items-center px-3 font-hand text-[1.4rem] leading-none font-bold transition-[color,rotate] duration-200 outline-none hover:-rotate-2 focus-visible:ring-2 focus-visible:ring-ring rounded-md",
                      active ? "text-accent" : "text-foreground/75 hover:text-foreground",
                    )}
                  >
                    {item.label}
                    {highlighted === item.href && (
                      <motion.svg
                        layoutId="nav-indicator"
                        aria-hidden
                        viewBox="0 0 100 12"
                        preserveAspectRatio="none"
                        className={cn("absolute bottom-0.5 left-2 -z-10 h-2.5 w-[calc(100%-1rem)]", active ? "text-accent" : "text-accent/45")}
                        transition={reduced ? { duration: 0 } : SPRING.morph}
                      >
                        {/* A brush stroke: thick in the middle, tapering at both ends */}
                        <path d="M2 8 C 20 3, 45 4, 60 5 S 90 4, 98 6 C 85 9, 55 9.5, 35 10 S 10 10, 2 8 Z" fill="currentColor" />
                      </motion.svg>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <ThemeSwitch />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="top" className="h-dvh gap-0 overflow-y-auto px-6 pt-5 pb-10">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SheetDescription className="sr-only">Pages on this site</SheetDescription>
              <Logo text={logoText} className="self-start" />
              <nav aria-label="Main" className="mt-12">
                <ul className="flex flex-col">
                  {items.map((item, i) => {
                    const active = item.href === current;
                    return (
                      <li key={item.href} className="enter border-b border-border/70" style={{ ["--enter-delay" as string]: `${60 + i * 45}ms` }}>
                        <SheetClose asChild>
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                              "group flex items-center justify-between py-3.5 font-hand text-[2.6rem] leading-none font-bold transition-colors",
                              active ? "text-accent" : "text-foreground hover:text-accent",
                            )}
                          >
                            <span>
                              <span className="mr-3 font-mono text-xs font-medium text-muted align-middle">
                                {String(i + 1).padStart(2, "0")}
                              </span>
                              {item.label}
                            </span>
                            <ArrowUpRight className="size-6 opacity-40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                          </Link>
                        </SheetClose>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
