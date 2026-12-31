// Plain text with his disciplines marked as if with a highlighter pen, in the
// accent colour. Each word is marked once, and only the first few, so the
// marks stay an emphasis.
const WORDS =
  /\b(design|film-?making|films?|3D animation|3D visualization|animation|educational technology|EdTech|research|calligraphy|teaching|MOOCs|rhythm)\b/gi;

export function Highlighted({ text, max = 3 }: { text: string; max?: number }) {
  const seen = new Set<string>();
  return (
    <>
      {text.split(WORDS).map((part, i) => {
        const word = part.toLowerCase();
        if (i % 2 === 0 || seen.has(word) || seen.size >= max) return part;
        seen.add(word);
        return (
          <mark
            key={i}
            className="rounded-[0.2em] bg-transparent bg-[linear-gradient(104deg,transparent_0.2em,color-mix(in_srgb,var(--accent)_26%,transparent)_0.35em,color-mix(in_srgb,var(--accent)_18%,transparent)_92%,transparent)] px-[0.15em] text-foreground [box-decoration-break:clone]"
          >
            {part}
          </mark>
        );
      })}
    </>
  );
}
