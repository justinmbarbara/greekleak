export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="mt-3 animate-pulse space-y-2">
      <div className="h-24 rounded bg-surface-2" />
      <div className="h-96 rounded bg-surface-2" />
    </div>
  );
}
