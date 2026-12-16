export function DevBanner() {
  if (process.env.APP_ENV === "production") return null;
  return (
    <div role="note" className="bg-warning-soft px-4 py-1 text-center text-xs text-text-2">
      Development build. Posts marked [Sample] and “Sample” chapters are fictional test data.
    </div>
  );
}
