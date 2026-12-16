export default function Loading() {
  return (
    <div role="status" className="animate-pulse">
      <span className="sr-only">Loading…</span>
      <div className="bleed mb-3 h-[7.5rem] bg-surface sm:mt-5 sm:rounded-lg" />
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_296px] lg:gap-5">
        <div className="bleed space-y-px overflow-hidden bg-line sm:rounded-lg">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-28 bg-surface" />
          ))}
        </div>
        <div className="hidden h-64 rounded-lg bg-surface lg:block" />
      </div>
    </div>
  );
}
