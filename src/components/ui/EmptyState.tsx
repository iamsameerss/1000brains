/** Shown where a list has no published items yet. */
export default function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="glass-card p-10 text-center text-sm text-muted font-body">{children}</div>
  );
}
