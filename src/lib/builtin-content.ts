/**
 * The demo items the public pages used to show when a collection was empty.
 * They are no longer shown anywhere: the admin can import them once, as
 * drafts, from Admin → Import, then edit and publish (or delete) each one.
 *
 * Some of this text was placeholder copy (for example the testimonials), so
 * it must be checked before anything is published.
 */
import { sanitizeRichText } from "@/lib/sanitize";

const p = (text: string) => `<p>${text}</p>`;

export const BUILTIN_FILMS = [
  { title: "The Quest", subtitle: "Helsinki Education Film Festival Nominee", category: "documentary", year: 2019, awards: ["Helsinki Nominee", "National Science Film Festival Nominee"], description: p("An award-nominated documentary exploring the intersection of education and technology in modern India.") },
  { title: "Learning Reimagined", subtitle: "Educational Film on Digital Pedagogy", category: "educational", year: 2021, awards: ["Best Educational Film - EdTech Awards"], description: p("A deep dive into how technology is transforming the traditional classroom experience.") },
  { title: "Rhythms of Design", subtitle: "Short Film on Creative Process", category: "short", year: 2022, awards: [], description: p("A visual exploration of how rhythm and percussion influence the design process.") },
];

export const BUILTIN_PROJECTS = [
  { title: "Architectural Visualization", category: "3d-visualization", tools: ["Blender", "3ds Max"], description: p("Photorealistic architectural renders for educational institutions.") },
  { title: "Character Animation Series", category: "3d-visualization", tools: ["Maya", "ZBrush"], description: p("Educational character animations for MOOC platform content.") },
  { title: "Product Visualization", category: "3d-visualization", tools: ["Blender", "Substance Painter"], description: p("High-fidelity product renders for design portfolio presentations.") },
  { title: "Devanagari Script Series", category: "calligraphy", tools: [], description: p("Traditional Indian calligraphy exploring form and rhythm.") },
  { title: "Modern Lettering", category: "calligraphy", tools: [], description: p("Contemporary hand-lettering with a digital twist.") },
  { title: "Typography Experiments", category: "calligraphy", tools: [], description: p("Experimental letterforms blending tradition with innovation.") },
  { title: "Festival Greetings Collection", category: "calligraphy", tools: [], description: p("Handcrafted greeting designs for cultural celebrations.") },
];

export const BUILTIN_COURSES = [
  { title: "3D Visualization and Animation", platform: "NPTEL", enrollments: 45000, url: "#", description: p("A comprehensive course on 3D visualization techniques using industry-standard tools, covering modeling, texturing, lighting, and animation.") },
  { title: "Introduction to Design Thinking", platform: "SWAYAM", enrollments: 32000, url: "#", description: p("Learn the fundamentals of design thinking methodology — empathize, define, ideate, prototype, and test.") },
  { title: "Visual Communication for Engineers", platform: "IITBombayX", enrollments: 18000, url: "#", description: p("Bridge the gap between engineering precision and visual storytelling through effective communication design.") },
  { title: "Creative Multimedia Production", platform: "edX", enrollments: 12000, url: "#", description: p("Master the art of multimedia production — from storyboarding and filming to post-production and distribution.") },
];

export const BUILTIN_TESTIMONIALS = [
  { name: "Priya Sharma", role: "Student, NPTEL", rating: 5, courseName: "3D Visualization and Animation", content: p("This course transformed my understanding of 3D visualization. Professor Sahasrabudhe's teaching style makes complex concepts accessible and engaging.") },
  { name: "Rahul Verma", role: "Designer, IITBombayX", rating: 5, courseName: "Visual Communication for Engineers", content: p("The visual communication course bridged a critical gap in my skill set. The practical assignments were incredibly well-designed.") },
  { name: "Ananya Gupta", role: "Educator, SWAYAM", rating: 5, courseName: "Introduction to Design Thinking", content: p("As a fellow educator, I found the design thinking course to be a masterclass in pedagogy itself. Highly recommended for anyone in education.") },
  { name: "Vikram Singh", role: "Student, edX", rating: 4, courseName: "Creative Multimedia Production", content: p("The multimedia production course gave me hands-on skills I use daily in my professional work. The quality of content is world-class.") },
];

export const BUILTIN_TALKS = [
  { title: "Design Thinking for a Better Tomorrow", type: "keynote", event: "Design Thinking Summit 2024", venue: "IIT Gandhinagar", date: new Date("2024-03-01"), description: p("A keynote exploring how design thinking methodologies can address complex societal challenges through creative problem-solving.") },
  { title: "The Art of Visual Communication", type: "workshop", event: "National Design Conference", venue: "NID Ahmedabad", date: new Date("2024-01-01"), description: p("A hands-on workshop on mastering visual communication for engineers, educators, and designers.") },
  { title: "EdTech & The Future of Learning", type: "panel", event: "India EdTech Forum", venue: "New Delhi", date: new Date("2023-11-01"), description: p("Panel discussion on the evolving landscape of educational technology and its impact on learner outcomes.") },
  { title: "Creativity in STEM Education", type: "guest-lecture", event: "Faculty Development Programme", venue: "IIT Bombay", date: new Date("2023-08-01"), description: p("Guest lecture on integrating creative methodologies into STEM curricula for enhanced learning engagement.") },
];

export const BUILTIN_RESEARCH = [
  { title: "Augmented Podcasts as a Pedagogical Tool for Enhanced Learning in MOOCs", authors: ["S. Sahasrabudhe", "A. Iyer", "D. Kumar"], journal: "Journal of Educational Technology & Society", year: 2023, tags: ["EdTech", "Augmented Podcasts", "MOOCs"], status: "published", abstract: p("Abstract to be added.") },
  { title: "Learner-Centric MOOC Design: A Framework for Scalable Digital Pedagogy", authors: ["S. Sahasrabudhe", "P. Gangatathalli"], journal: "International Conference on Learning Sciences", year: 2022, tags: ["LCM", "MOOC Design", "Pedagogy"], status: "published", abstract: p("Abstract to be added.") },
  { title: "Impact of Visual Design on MOOC Completion Rates", authors: ["S. Sahasrabudhe", "Research Team"], journal: "ICSSR Funded Research", year: 2024, tags: ["ICSSR", "Visual Design", "Completion Rates"], status: "funded", fundingSource: "ICSSR", abstract: p("Abstract to be added.") },
];

/** The biography shown on /about when none has been saved yet. */
export const BUILTIN_BIO = sanitizeRichText(
  p("A multidisciplinary creative professional with over 25 years of experience spanning design, filmmaking, 3D animation, educational technology, and research. With a BFA foundation and ZICA-trained animation expertise, Prof. Sahasrabudhe bridges the worlds of fine arts and technology to create impactful educational experiences.") +
    p("As a Professor of Practice at IIT Gandhinagar and an edX Prize 2019 Finalist, he has reached over 100,000 learners through MOOCs on NPTEL, SWAYAM, IITBombayX, and edX. His ICSSR-funded research on augmented podcasts and the Learner-Centric MOOC (LCM) framework are advancing the frontiers of digital pedagogy.")
);
