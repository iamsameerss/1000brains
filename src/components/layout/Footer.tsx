// Layout pattern: Arc UI "site-footer" (free tier), https://uiarc.dev, via the platform
// design system. Licence: MIT. Adapted: link columns from the CMS, contact and social
// links, and a large wordmark that fades into the page.
import Link from "next/link";
import { ArrowUpRight, Mail, Heart } from "lucide-react";
import { CODED_EMAILS } from "@/lib/coded-email";
import { Logo } from "@/components/layout/Logo";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { Scribble } from "@/components/studio/Scribble";
import { NAV_ITEMS, type INavigationItem } from "@/types";
import type { BlockItem } from "@/lib/page-content";

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function TwitterIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1V12h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
    </svg>
  );
}

function GoogleScholarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5-10 5z" />
      <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />
    </svg>
  );
}

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

interface DBSettings {
  logoText?: string;
  tagline?: string;
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    facebook?: string;
    instagram?: string;
    youtube?: string;
    scholar?: string;
    blog?: string;
    email: string;
    gmail?: string;
  };
}

export default function Footer({
  navigation: navigationList,
  settings,
  portfolio,
}: {
  navigation: INavigationItem[];
  settings: DBSettings | null;
  portfolio: BlockItem[];
}) {
  const logoText = settings?.logoText || "1000brains";
  // Only what the admin has filled in: an empty box hides that link.
  const links = settings?.socialLinks;
  const emails = (settings ? [links?.email, links?.gmail] : Object.values(CODED_EMAILS)).filter((address) => !!address);
  const socialLinks = [
    { icon: LinkedinIcon, href: links?.linkedin, label: "LinkedIn" },
    { icon: TwitterIcon, href: links?.twitter, label: "Twitter" },
    { icon: FacebookIcon, href: links?.facebook, label: "Facebook" },
    { icon: InstagramIcon, href: links?.instagram, label: "Instagram" },
    { icon: YoutubeIcon, href: links?.youtube, label: "YouTube" },
    { icon: GoogleScholarIcon, href: links?.scholar, label: "Google Scholar" },
    { icon: GlobeIcon, href: links?.blog, label: "Blog" },
  ].filter((social) => !!social.href);

  const activeNavList = navigationList.length > 0 ? navigationList : NAV_ITEMS;

  const columns: { title: string; links: { label: string; href: string; external?: boolean }[] }[] = [
    { title: "Portfolio", links: portfolio.filter((p) => p.title).map((p) => ({ label: p.title ?? "", href: p.link || "/" })) },
    { title: "Explore", links: activeNavList.filter((n) => n.href !== "/").map((n) => ({ label: n.label, href: n.href })) },
    {
      title: "Affiliations",
      links: [
        { label: "IIT Gandhinagar", href: "https://iitgn.ac.in", external: true },
        { label: "NPTEL / SWAYAM", href: "https://nptel.ac.in", external: true },
        { label: "EdTech Society", href: "#", external: true },
        ...(links?.blog ? [{ label: "1000 Brains Blog", href: links.blog, external: true }] : []),
      ],
    },
  ];

  return (
    <footer className="relative mt-8 overflow-hidden rounded-t-[2rem] border-t border-card-border bg-[var(--footer-bg)] md:rounded-t-[3rem]">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-dots opacity-60 mask-fade-b" />
      <div className="section-container relative pt-16 pb-8 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr] lg:gap-16">
          {/* Brand */}
          <div className="max-w-sm">
            <Logo text={logoText} />
            <p className="mt-5 -rotate-1 font-hand text-[1.45rem] leading-snug text-muted">
              The digital identity of Prof. Sameer Sahasrabudhe — {settings?.tagline || "10 traits, 1 digital identity"}.
            </p>

            <div className="mt-6 space-y-2 font-mono text-[0.8rem]">
              {/* Coded addresses, not links, so spam bots can't collect them (see lib/coded-email). */}
              {emails.map((address) => (
                <p key={address} className="flex items-start gap-2.5 text-foreground/80">
                  <Mail className="mt-0.5 size-4 shrink-0 text-accent" />
                  <span>{address}</span>
                </p>
              ))}
            </div>

            {socialLinks.length > 0 && (
              <ul className="mt-6 flex flex-wrap items-center gap-2" aria-label="Social links">
                {socialLinks.map(({ icon: Icon, href, label }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      title={label}
                      className="grid size-10 place-items-center rounded-full border border-card-border bg-background/60 text-foreground/70 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-accent hover:text-white"
                    >
                      <Icon className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3">
            {columns.map((col) => (
              <nav key={col.title} aria-label={col.title} className="last:col-span-2 sm:last:col-span-1">
                <h2 className="relative mb-5 w-fit font-hand text-[1.7rem] leading-none font-bold text-heading">
                  {col.title}
                  <Scribble shape="underline" strokeWidth={3} className="absolute -bottom-2 left-0 h-2.5 w-full" />
                </h2>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-center gap-1 font-hand text-[1.3rem] leading-tight text-foreground/80 hover:text-accent bg-[linear-gradient(var(--accent),var(--accent))] bg-[length:0%_2px] bg-[position:0_100%] bg-no-repeat transition-[background-size,color] duration-300 hover:bg-[length:100%_2px]"
                        >
                          {link.label}
                          <ArrowUpRight className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                        </a>
                      ) : (
                        <Link href={link.href} className="font-hand text-[1.3rem] leading-tight text-foreground/80 hover:text-accent bg-[linear-gradient(var(--accent),var(--accent))] bg-[length:0%_2px] bg-[position:0_100%] bg-no-repeat transition-[background-size,color] duration-300 hover:bg-[length:100%_2px]">
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-2 border-t border-border pt-6 text-center sm:flex-row sm:text-left">
          <p className="font-mono text-[0.7rem] tracking-wide text-muted">
            &copy; {new Date().getFullYear()} Prof. Sameer Sahasrabudhe (<span lang="hi">समीर सहस्रबुद्धे</span>), IIT Gandhinagar &middot; {logoText}. All rights reserved.
          </p>
          <p className="flex shrink-0 -rotate-2 items-center gap-1.5 font-hand text-xl text-muted">
            Crafted with <Heart className="size-3 fill-accent text-accent" /> by{" "}
            <a href="https://github.com/RutikKulkarni" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
              Rutik Kulkarni
            </a>
          </p>
        </div>
      </div>

      {/* Wordmark */}
      <ScrollReveal className="pointer-events-none relative select-none" delay={0.1}>
        <p
          aria-hidden
          className="mask-fade-b -mb-[0.22em] text-center font-heading leading-none font-bold tracking-tighter text-primary/10 text-[clamp(4.5rem,19vw,17rem)] dark:text-primary/15"
        >
          {logoText}
        </p>
      </ScrollReveal>
    </footer>
  );
}
