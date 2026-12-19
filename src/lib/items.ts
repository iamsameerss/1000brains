/** Small display helpers shared by the section pages and the item pages. */

/** Where "Read paper" goes: the PDF/web link, else the DOI. */
export function paperLink(paper: { pdfUrl?: string; doi?: string }): string | undefined {
  if (paper.pdfUrl) return paper.pdfUrl;
  if (!paper.doi) return undefined;
  return /^https?:\/\//.test(paper.doi) ? paper.doi : `https://doi.org/${paper.doi}`;
}

/** Talk dates as "Month YYYY". */
export function formatTalkDate(date: string | Date): string {
  return new Date(date).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

/** Page of a paper, talk or course; undefined for items saved before slugs existed. */
export const itemPath = {
  paper: (slug?: string) => (slug ? `/edtech-lab/research/${slug}` : undefined),
  talk: (slug?: string) => (slug ? `/interdisciplinary/talks/${slug}` : undefined),
  course: (slug?: string) => (slug ? `/global-classroom/courses/${slug}` : undefined),
};
