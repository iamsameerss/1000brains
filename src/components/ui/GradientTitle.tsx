/** "Title <highlight>" with the highlighted words in the accent gradient. */
export default function GradientTitle({ title, highlight }: { title?: string; highlight?: string }) {
  return (
    <>
      {title}
      {title && highlight ? " " : null}
      {highlight && <span className="gradient-text">{highlight}</span>}
    </>
  );
}
