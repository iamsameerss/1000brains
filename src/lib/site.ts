// Who the site is about and where it lives, for search engines: the site's
// address, whether it should be indexed, and the structured data (JSON-LD)
// that tells Google this site belongs to Prof. Sameer Sahasrabudhe
// (समीर सहस्रबुद्धे) of IIT Gandhinagar.
import type { ISiteSettings, Serialized } from "@/types";

/**
 * The site's own address, without a trailing slash. NEXT_PUBLIC_SITE_URL wins;
 * on Vercel it's otherwise the production domain (the custom domain once one
 * is connected).
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/+$/, "");

/** Only the production site is indexed; preview deployments stay out of search results. */
export const INDEXABLE = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : true;

export const absoluteUrl = (path = "/") => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`);

export const PERSON = {
  name: "Sameer Sahasrabudhe",
  fullName: "Prof. Sameer Sahasrabudhe",
  nameHindi: "समीर सहस्रबुद्धे",
  /** Other ways people write or search for his name. */
  alternateNames: ["समीर सहस्रबुद्धे", "Prof. Sameer Sahasrabudhe", "Dr. Sameer Sahasrabudhe", "Sameer S. Sahasrabudhe", "Sameer Sahasrabuddhe"],
  jobTitle: "Professor of Practice",
  organization: { name: "IIT Gandhinagar", legalName: "Indian Institute of Technology Gandhinagar", url: "https://iitgn.ac.in" },
  knowsAbout: [
    "Design",
    "Film-making",
    "Animation",
    "3D visualization",
    "Calligraphy",
    "Educational technology",
    "MOOCs",
    "Learner-centric MOOC design",
    "Pedagogy",
    "Human-computer interaction",
    "Percussion",
  ],
  traits: ["Designer", "Film-maker", "Animator", "EdTech Researcher", "Professor", "Blogger", "Speaker", "Percussionist", "Ideator", "Calligrapher"],
} as const;

export const SITE_NAME = "1000brains";

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const ORG_ID = `${SITE_URL}/#iitgn`;

type Settings = Serialized<ISiteSettings> | null | undefined;

/** His profiles elsewhere, which tell Google they are the same person. */
function profiles(settings: Settings) {
  const links = settings?.socialLinks ?? ({} as NonNullable<Settings>["socialLinks"]);
  return [links?.linkedin, links?.twitter, links?.youtube, links?.blog, links?.facebook, links?.instagram, links?.scholar].filter(
    (u): u is string => typeof u === "string" && /^https?:\/\//.test(u)
  );
}

/** The person, the institute and the website, linked together. */
export function siteGraph(settings: Settings, description?: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: PERSON.name,
        alternateName: PERSON.alternateNames,
        honorificPrefix: "Prof.",
        jobTitle: settings?.heroSubtitle || `${PERSON.jobTitle}, ${PERSON.organization.name}`,
        description,
        url: SITE_URL,
        image: settings?.profileImage ? absoluteUrl(settings.profileImage) : absoluteUrl("/opengraph-image"),
        worksFor: { "@id": ORG_ID },
        affiliation: { "@id": ORG_ID },
        knowsAbout: PERSON.knowsAbout,
        hasOccupation: PERSON.traits.map((name) => ({ "@type": "Occupation", name })),
        sameAs: profiles(settings),
        ...(settings?.socialLinks?.email ? { email: `mailto:${settings.socialLinks.email}` } : {}),
      },
      {
        "@type": "CollegeOrUniversity",
        "@id": ORG_ID,
        name: PERSON.organization.name,
        legalName: PERSON.organization.legalName,
        url: PERSON.organization.url,
        sameAs: ["https://en.wikipedia.org/wiki/Indian_Institute_of_Technology_Gandhinagar"],
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE_NAME,
        alternateName: [PERSON.fullName, PERSON.nameHindi],
        url: SITE_URL,
        inLanguage: "en-IN",
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        about: { "@id": PERSON_ID },
      },
    ],
  };
}

/** The About page: a profile page about him. */
export function profilePage(path: string, description?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: absoluteUrl(path),
    name: `About ${PERSON.fullName}`,
    description,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: { "@id": PERSON_ID },
  };
}

/** The trail from the home page to this one. */
export function breadcrumbs(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...trail].map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

/** One piece of his work (a film, project, paper, talk or course), credited to him. */
export function workItem(type: string, item: { name: string; path: string; description?: string; image?: string; extra?: Record<string, unknown> }) {
  return {
    "@context": "https://schema.org",
    "@type": type,
    name: item.name,
    url: absoluteUrl(item.path),
    ...(item.description ? { description: item.description } : {}),
    ...(item.image ? { image: absoluteUrl(item.image) } : {}),
    author: { "@type": "Person", "@id": PERSON_ID, name: PERSON.name },
    isPartOf: { "@id": WEBSITE_ID },
    ...item.extra,
  };
}
