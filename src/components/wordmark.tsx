export function Wordmark({ size = "sm" }: { size?: "sm" | "lg" }) {
  const cls = size === "lg" ? "text-3xl sm:text-4xl" : "text-[1.35rem]";
  return (
    <span className={`font-serif font-extrabold leading-none tracking-tight ${cls}`}>
      <span className="text-text">The Greek </span>
      <span className="text-accent">Leak</span>
    </span>
  );
}
