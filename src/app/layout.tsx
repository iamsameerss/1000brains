import type { Metadata } from "next";
import { Playfair_Display, Inter, Caveat, Yatra_One } from "next/font/google";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { FilmCut } from "@/components/studio/FilmCut";
import { SiteAnalytics } from "@/components/providers/SiteAnalytics";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

// Handwriting for notes and captions, and a brush Devanagari for his name.
const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "700"],
});

const yatra = Yatra_One({
  variable: "--font-yatra",
  subsets: ["devanagari"],
  display: "swap",
  weight: "400",
  preload: false,
});

// The site's own address, so shared links get full links to their preview
// picture. On Vercel it's the production address; set NEXT_PUBLIC_SITE_URL
// to use a custom domain instead.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Prof. Sameer Sahasrabudhe | 1000brains",
    template: "%s | 1000brains",
  },
  description:
    "Portfolio of Professor Sameer Sahasrabudhe — Designer, Film-maker, Animator, EdTech Researcher, Professor, Blogger, Speaker, Percussionist, Ideator & Calligrapher. 10 traits, 1 digital identity.",
  keywords: [
    "Sameer Sahasrabudhe",
    "1000brains",
    "IIT Gandhinagar",
    "EdTech",
    "Design",
    "Film-maker",
    "Professor of Practice",
    "MOOC",
    "NPTEL",
    "SWAYAM",
  ],
  authors: [{ name: "Prof. Sameer Sahasrabudhe" }],
  // Each page's own title and description fill in its share card; the
  // picture is app/opengraph-image.tsx.
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "1000brains",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${playfair.variable} ${inter.variable} ${caveat.variable} ${yatra.variable}`}
    >
      <body className="min-h-screen flex flex-col antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <FilmCut />
        </ThemeProvider>
        <SiteAnalytics />
      </body>
    </html>
  );
}
