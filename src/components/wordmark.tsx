/**
 * Wordmark: "the greek leak." set lowercase in heavy Geist with tight tracking,
 * closed by an accent full stop (the one brand flourish). No serif, no Greek
 * letters, no school colors, so it works for every campus.
 */
export function Wordmark({ size = "sm" }: { size?: "sm" | "lg" }) {
  const cls = size === "lg" ? "text-[2rem] sm:text-[2.5rem]" : "text-[1.25rem] sm:text-[1.375rem]";
  return (
    <span className={`inline-flex items-baseline font-extrabold leading-none tracking-[-0.045em] text-text ${cls}`}>
      <span aria-hidden="true">the greek leak</span>
      <span aria-hidden="true" className="text-accent">
        .
      </span>
      <span className="sr-only">The Greek Leak</span>
    </span>
  );
}
