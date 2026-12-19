/** Shown where a list has no published items yet: a note pencilled on the page. */
export default function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-xl -rotate-1 border-2 border-dashed border-ink/20 bg-paper/70 px-8 py-10 text-center font-hand text-2xl text-muted">
      {children}
    </div>
  );
}
