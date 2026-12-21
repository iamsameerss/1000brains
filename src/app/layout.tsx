import type { Metadata } from "next";
import { Playfair_Display, Inter, Caveat, Yatra_One, Tiro_Devanagari_Hindi } from "next/font/google";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { FilmCut } from "@/components/studio/FilmCut";
import { SiteAnalytics } from "@/components/providers/SiteAnalytics";
import "./globals.css";
import { INDEXABLE, PERSON, SITE_NAME, SITE_URL } from "@/lib/site";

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

// Handwriting for notes and captions, a brush Devanagari for the blog's
// १००० mark, and a book serif Devanagari for his name, to sit with Playfair.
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

const tiro = Tiro_Devanagari_Hindi({
  variable: "--font-tiro",
  subsets: ["devanagari"],
  display: "swap",
  weight: "400",
  preload: false,
});

// What search engines and share cards show. Each page sets its own title and
// description; the share picture is app/opengraph-image.tsx; who the site is
// about is described in lib/site.ts.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${PERSON.fullName} (${PERSON.nameHindi}) · ${PERSON.organization.name}`,
    template: `%s | ${PERSON.name}`,
  },
  description: `${PERSON.fullName} (${PERSON.nameHindi}), ${PERSON.jobTitle} at ${PERSON.organization.name}: designer, film-maker, animator, EdTech researcher, speaker, percussionist and calligrapher. 1000brains: 10 traits, 1 digital identity.`,
  applicationName: SITE_NAME,
  keywords: [
    PERSON.name,
    PERSON.nameHindi,
    "Prof. Sameer Sahasrabudhe",
    "Sameer Sahasrabudhe IIT Gandhinagar",
    "Sameer Sahasrabudhe IITGN",
    "समीर सहस्रबुद्धे आईआईटी गांधीनगर",
    "1000brains",
    "IIT Gandhinagar",
    "Professor of Practice",
    "EdTech",
    "Educational technology",
    "MOOC",
    "NPTEL",
    "SWAYAM",
    "Design",
    "Film-maker",
    "Animation",
    "Calligraphy",
  ],
  authors: [{ name: PERSON.fullName, url: SITE_URL }],
  creator: PERSON.fullName,
  publisher: PERSON.fullName,
  category: "education",
  // Each page's own address on the main domain, so copies (such as the
  // vercel.app address) don't compete with it in search results.
  alternates: { canonical: "./" },
  robots: INDEXABLE
    ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } }
    : { index: false, follow: false },
  // Ownership checks for Google Search Console and Bing Webmaster Tools.
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
  },
  // Each page's own title and description fill in its share card.
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SITE_NAME,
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
      className={`${playfair.variable} ${inter.variable} ${caveat.variable} ${yatra.variable} ${tiro.variable}`}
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
