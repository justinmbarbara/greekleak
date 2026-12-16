export default function Loading() {
  return (
    <div role="status" className="mt-3 animate-pulse space-y-2">
      <span className="sr-only">Loading…</span>
      <div className="h-24 rounded bg-surface-2" />
      <div className="h-96 rounded bg-surface-2" />
    </div>
  );
}
