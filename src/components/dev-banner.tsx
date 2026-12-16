export function DevBanner() {
  if (process.env.APP_ENV === "production") return null;
  return (
    <div role="note" className="bg-text px-3 py-1.5 text-center text-xs text-bg">
      Development preview. Every post, comment and chapter shown is fictional sample data.
    </div>
  );
}
