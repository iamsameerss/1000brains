import { getCourses, getFilms, getProjects, getResearch, getSettings, getTalks, getTraits } from "@/lib/data";
import { absoluteUrl, PERSON, SITE_NAME } from "@/lib/site";
import { formatTalkDate, itemPath } from "@/lib/items";
import { toPlainText } from "@/lib/sanitize";
import { decodeEntities } from "@/lib/wordpress";
import { firstSentences } from "@/lib/text";
import { tabForCategory, VISUAL_TABS } from "@/app/visual-narrative/tabs";

// /llms.txt: a Markdown summary of the site for AI assistants (llmstxt.org).
// Built from the database like the sitemap, so it follows the admin within
// the same five minutes.
export const revalidate = 300;

/** HTML or entity-laden text as one plain line. */
const plain = (text: string | undefined) => (text ? decodeEntities(toPlainText(text)) : "");
/** A short description for a list item: the first sentence or two. */
const blurb = (text: string | undefined, length = 160) => {
  const summary = firstSentences(plain(text), length);
  return summary.length > length * 2 ? `${summary.slice(0, length * 2).trimEnd()}…` : summary;
};
/** A Markdown list line: [title](url): description. */
const line = (title: string, path: string | undefined, note?: string) => {
  const label = plain(title).replace(/[[\]]/g, "");
  const head = path ? `[${label}](${absoluteUrl(path)})` : label;
  return `- ${head}${note ? `: ${note}` : ""}`;
};
const section = (title: string, lines: string[]) => (lines.length ? [`## ${title}`, "", ...lines, ""] : []);

export async function GET() {
  const [settings, traits, films, projects, papers, talks, courses] = await Promise.all([
    getSettings(),
    getTraits(),
    getFilms(),
    getProjects(),
    getResearch(),
    getTalks(),
    getCourses(),
  ]);

  const bio = (settings?.bio ?? "")
    .split(/<\/p>/i)
    .map(plain)
    .filter(Boolean);
  const links = settings?.socialLinks;
  const elsewhere = [
    ["LinkedIn", links?.linkedin],
    ["YouTube", links?.youtube],
    ["Blog (WordPress)", links?.blog],
    ["Google Scholar", links?.scholar],
    ["X / Twitter", links?.twitter],
    ["Instagram", links?.instagram],
    ["Facebook", links?.facebook],
  ].filter((pair): pair is [string, string] => typeof pair[1] === "string" && /^https?:\/\//.test(pair[1]));

  const body = [
    `# ${PERSON.fullName} (${PERSON.nameHindi})`,
    "",
    `> ${PERSON.jobTitle} in Design at ${PERSON.organization.legalName} (${PERSON.organization.name}). ` +
      `Designer, film-maker, animator, EdTech researcher, speaker, percussionist and calligrapher. ` +
      `${SITE_NAME} is his personal site: "${plain(settings?.tagline) || "10 traits, 1 digital identity"}".`,
    "",
    ...bio.flatMap((paragraph) => [paragraph, ""]),
    `Also written as: ${PERSON.alternateNames.join(", ")}.`,
    "",
    ...section("Main pages", [
      line("About", "/about", "biography, curriculum vitae, awards and the contact form"),
      line("Visual Narrative", "/visual-narrative", "films, design, 3D visualization and calligraphy"),
      line("EdTech Lab", "/edtech-lab", "research papers and educational-technology projects"),
      line("Global Classroom", "/global-classroom", "online courses (MOOCs) and what learners say"),
      line("Interdisciplinary", "/interdisciplinary", "talks, workshops, percussion and ideation"),
      line("Blog", "/blog", "posts from his 1000 Brains blog"),
      line("Contact", "/about#contact"),
    ]),
    ...section(
      "Ten traits",
      traits.map((t) => line(t.name, t.targetUrl, plain(t.description)))
    ),
    ...section(
      "Films",
      films.map((f) =>
        line(f.title, f.slug && `/visual-narrative/films/${f.slug}`, [f.year, blurb(f.subtitle || f.description)].filter(Boolean).join(". "))
      )
    ),
    ...section(
      "Design, 3D and calligraphy work",
      projects.map((p) => {
        const tab = tabForCategory(p.category);
        const label = VISUAL_TABS.find((x) => x.id === tab)?.label;
        return line(p.title, p.slug && `/visual-narrative/${tab}/${p.slug}`, [label, blurb(p.description, 120)].filter(Boolean).join(". "));
      })
    ),
    ...section(
      "Online courses",
      courses.map((c) => line(c.title, itemPath.course(c.slug), [c.platform !== "other" && c.platform, blurb(c.description, 120)].filter(Boolean).join(". ")))
    ),
    ...section(
      "Research papers",
      papers.map((p) => line(p.title, itemPath.paper(p.slug), [p.year, plain(p.journal)].filter(Boolean).join(", ")))
    ),
    ...section(
      "Talks and workshops",
      talks.map((t) => line(t.title, itemPath.talk(t.slug), [plain(t.event), t.date && formatTalkDate(t.date)].filter(Boolean).join(", ")))
    ),
    ...section(
      "Elsewhere",
      elsewhere.map(([label, url]) => `- [${label}](${url})`)
    ),
    ...section("Optional", [line("Sitemap", "/sitemap.xml", "every public page on this site")]),
  ];

  return new Response(body.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
