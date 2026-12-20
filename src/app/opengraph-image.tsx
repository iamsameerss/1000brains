// The picture shown when a link to the site is shared (WhatsApp, LinkedIn, X,
// Slack…): the split-brain mark, his name, and the "10 traits" line, on the
// site's graph paper. Made once at build time.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Prof. Sameer Sahasrabudhe · 1000brains: 10 traits, 1 digital identity";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NAVY = "#2C3E6B";
const TERRACOTTA = "#C47344";
const PAPER = "#F5F0E8";
const CARD = "#FBF7EF";
const MUTED = "#7A7268";

const font = (file: string) => readFile(join(process.cwd(), "assets/og", file));

const TRAITS = ["Designer", "Film-maker", "Animator", "EdTech Researcher", "Professor", "Blogger", "Speaker", "Percussionist", "Ideator", "Calligrapher"];

/** The logo's split brain (see components/layout/Logo.tsx), drawn still. */
function Brain({ px }: { px: number }) {
  return (
    <svg width={px} height={px} viewBox="2 1.5 44 44">
      <path
        fill={NAVY}
        d="M23 8C19 5.2 12.8 6.4 10.8 10.6 6.8 11.2 4.6 15.2 6.3 18.6 3.2 21.2 3.3 26.4 6.4 28.7 5.4 32.8 8 36.8 12.2 37.2 13.8 40.8 18.8 42.2 23 39.6Z"
      />
      <path
        fill={TERRACOTTA}
        d="M25 8C29 5.2 35.2 6.4 37.2 10.6 41.2 11.2 43.4 15.2 41.7 18.6 44.8 21.2 44.7 26.4 41.6 28.7 42.6 32.8 40 36.8 35.8 37.2 34.2 40.8 29.2 42.2 25 39.6Z"
      />
      <path fill="none" stroke={CARD} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" d="M23 14.5H16.5L13.5 17.5M23 23H10M23 31H17.5L14.5 34" />
      <path
        fill="none"
        stroke={CARD}
        strokeWidth={2}
        strokeLinecap="round"
        d="M25.5 14C29.5 12 33 16.5 37.5 14M25.5 22.5C29.5 19 34.5 26.5 40.5 21.5M25.5 31C29.5 34 33 27.5 37 32.5"
      />
      <circle cx={13.5} cy={17.5} r={1.9} fill={NAVY} stroke={CARD} strokeWidth={1.4} />
      <circle cx={10} cy={23} r={1.9} fill={NAVY} stroke={CARD} strokeWidth={1.4} />
      <circle cx={14.5} cy={34} r={1.9} fill={NAVY} stroke={CARD} strokeWidth={1.4} />
    </svg>
  );
}

export default async function Image() {
  const [playfair, caveat, inter, interSemi, mono] = await Promise.all([
    font("playfair-display-latin-700-normal.woff"),
    font("caveat-latin-700-normal.woff"),
    font("inter-latin-400-normal.woff"),
    font("inter-latin-600-normal.woff"),
    font("jetbrains-mono-latin-500-normal.woff"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: PAPER,
          backgroundImage: "linear-gradient(rgba(44,62,107,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(44,62,107,0.07) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          fontFamily: "Inter",
          color: NAVY,
        }}
      >
        {/* The card, pinned with tape */}
        <div
          style={{
            position: "absolute",
            left: 56,
            top: 56,
            right: 56,
            bottom: 56,
            display: "flex",
            alignItems: "center",
            background: CARD,
            borderRadius: 18,
            border: "1px solid rgba(35,32,28,0.08)",
            boxShadow: "0 24px 60px rgba(44,62,107,0.16)",
            padding: "0 64px 0 56px",
            gap: 52,
          }}
        >
          <div style={{ position: "absolute", top: -18, left: 90, width: 150, height: 38, background: "rgba(222,205,150,0.75)", transform: "rotate(-4deg)" }} />
          <div style={{ position: "absolute", bottom: -16, right: 330, width: 130, height: 34, background: "rgba(222,205,150,0.75)", transform: "rotate(5deg)" }} />

          <div style={{ display: "flex", transform: "rotate(-6deg)" }}>
            <Brain px={290} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ fontFamily: "Mono", fontSize: 19, letterSpacing: 4, color: TERRACOTTA }}>PROFESSOR OF PRACTICE · IIT GANDHINAGAR</div>
            <div style={{ display: "flex", flexDirection: "column", marginTop: 14 }}>
              <div style={{ fontFamily: "Playfair", fontSize: 74, lineHeight: 1.02 }}>Sameer</div>
              <div style={{ fontFamily: "Playfair", fontSize: 74, lineHeight: 1.02 }}>Sahasrabudhe</div>
              <svg width={470} height={18} viewBox="0 0 100 8" preserveAspectRatio="none" style={{ marginTop: 6 }}>
                <path d="M2 5 C 30 2, 60 7, 98 3" fill="none" stroke={TERRACOTTA} strokeWidth={2.4} strokeLinecap="round" />
              </svg>
            </div>
            <div style={{ fontFamily: "Caveat", fontSize: 46, color: TERRACOTTA, marginTop: 10, transform: "rotate(-1.5deg)" }}>10 traits, 1 digital identity</div>
            <div style={{ display: "flex", flexWrap: "wrap", marginTop: 18, fontSize: 17.5, color: MUTED, lineHeight: 1.5 }}>
              {TRAITS.map((t, i) => (
                <span key={t} style={{ display: "flex" }}>
                  {t}
                  {i < TRAITS.length - 1 && <span style={{ color: TERRACOTTA, margin: "0 10px" }}>·</span>}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* The wordmark, bottom right */}
        <div style={{ position: "absolute", right: 84, bottom: 14, display: "flex", alignItems: "baseline", gap: 4 }}>
          <span style={{ fontFamily: "Playfair", fontSize: 30 }}>1000</span>
          <span style={{ fontFamily: "Caveat", fontSize: 36, color: TERRACOTTA }}>brains</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Playfair", data: playfair, weight: 700, style: "normal" },
        { name: "Caveat", data: caveat, weight: 700, style: "normal" },
        { name: "Inter", data: inter, weight: 400, style: "normal" },
        { name: "Inter", data: interSemi, weight: 600, style: "normal" },
        { name: "Mono", data: mono, weight: 500, style: "normal" },
      ],
    }
  );
}
