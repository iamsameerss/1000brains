/**
 * Site settings used when no SiteSettings document exists yet.
 * Shared by GET /api/settings and server-rendered pages.
 */
import { BUILTIN_BIO } from "@/lib/builtin-content";
import { CODED_EMAILS } from "@/lib/coded-email";

export const DEFAULT_SETTINGS = {
  bio: BUILTIN_BIO,
  tagline: "10 traits, 1 digital identity",
  profileImage: "",
  heroTitle: "Sameer Sahasrabudhe",
  heroSubtitle: "Professor of Practice, IIT Gandhinagar",
  logoText: "1000brains",
  stats: { learners: 100000, blogVisits: 176181, yearsExperience: 25, phdScholars: 3 },
  socialLinks: {
    ...CODED_EMAILS,
    blog: "https://ssameers.wordpress.com/",
    facebook: "https://www.facebook.com/ssameers23",
    instagram: "https://www.instagram.com/ssameers23/",
    linkedin: "https://www.linkedin.com/in/ssameers23",
    youtube: "https://www.youtube.com/@ssameers23",
    scholar: "https://scholar.google.com/citations?user=fEZp1N8AAAAJ&hl=en&authuser=1",
  },
  cvUrl: "",
  phdScholars: [
    // PhD students co-guided, as listed on ssameers.wordpress.com/students.
    { name: "Meera Iyer", institution: "Amity University (graduated 2022)", topic: "Self Integration In Cyberspace Scale (SICS) for Adolescents" },
    {
      name: "Ganesh Lokhande",
      institution: "Symbiosis International University (joined 2020)",
      topic: "Instructional Design of MOOCs: Developing an Interactive Constructor for Creating eLearning Videos",
    },
    { name: "Jatin Ambasana", institution: "IIT Bombay (joined 2021)", topic: "" },
  ],
};
