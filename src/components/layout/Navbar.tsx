"use client";

// Header pattern: Arc UI "site-header" (free tier), https://uiarc.dev/components/blocks/site-header,
// via the platform design system. Licence: MIT. Adapted: a floating pill that turns
// glassy once the page scrolls, a highlight that glides to the hovered or current
// link, and a full-height shadcn Sheet for the mobile menu.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Menu } from "lucide-react";
import { NAV_HINTS, NAV_ITEMS, type INavigationItem } from "@/types";
import { cn } from "@/lib/utils";
import { SPRING } from "@/components/motion/tokens";
import { ThemeSwitch } from "@/components/layout/ThemeSwitch";
import { Logo } from "@/components/layout/Logo";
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

export { Logo };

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
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <div
        className={cn(
          "mx-auto flex h-14 max-w-[1224px] items-center justify-between gap-6 rounded-full border px-3 pl-4 md:px-5 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 md:h-16",
          scrolled
            ? "border-card-border bg-background/75 shadow-[0_8px_30px_var(--shadow-color)] backdrop-blur-xl"
            : "border-transparent bg-transparent",
        )}
      >
        <Logo text={logoText} />

        <nav aria-label="Main" className="hidden lg:block" onPointerLeave={() => setHovered(null)}>
          <ul className="flex items-center gap-1 xl:gap-2">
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
                      "relative isolate flex h-12 flex-col items-center justify-center gap-1.5 px-2 font-body text-[0.88rem] leading-none whitespace-nowrap xl:px-3 xl:text-[0.95rem] font-medium transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md",
                      active ? "text-accent" : "text-foreground/75 hover:text-foreground",
                    )}
                  >
                    {item.label}
                    {NAV_HINTS[item.href] && (
                      <span className={cn("hidden text-[0.7rem] leading-none font-normal xl:block", active ? "text-accent" : "text-foreground/60")}>
                        {NAV_HINTS[item.href]}
                      </span>
                    )}
                    {highlighted === item.href && (
                      <motion.svg
                        layoutId="nav-indicator"
                        aria-hidden
                        viewBox="0 0 100 12"
                        preserveAspectRatio="none"
                        className={cn("absolute bottom-1 left-2 xl:-bottom-1 -z-10 h-2 w-[calc(100%-1rem)]", active ? "text-accent" : "text-accent/45")}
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
              <Button variant="ghost" size="icon" className="hover:bg-transparent hover:text-accent aria-expanded:bg-transparent lg:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="top" className="h-dvh gap-0 overflow-y-auto px-6 pt-5 pb-10">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SheetDescription className="sr-only">Pages on this site</SheetDescription>
              <Logo text={logoText} className="self-start" onClick={() => setOpen(false)} />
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
                              "group flex items-center justify-between py-4 font-body text-[1.75rem] leading-none font-semibold tracking-tight transition-colors",
                              active ? "text-accent" : "text-foreground hover:text-accent",
                            )}
                          >
                            <span>
                              <span className="mr-3 font-mono text-xs font-medium text-muted align-middle">
                                {String(i + 1).padStart(2, "0")}
                              </span>
                              {item.label}
                              {NAV_HINTS[item.href] && (
                                <span className="mt-2 ml-7 block text-sm leading-none font-normal tracking-normal text-foreground/60">{NAV_HINTS[item.href]}</span>
                              )}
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
