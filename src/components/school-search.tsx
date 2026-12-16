export function SchoolSearch({ defaultValue, autoFocus = false }: { defaultValue?: string; autoFocus?: boolean }) {
  return (
    <form action="/schools" method="get" role="search" className="flex gap-1.5">
      <label htmlFor="school-q" className="sr-only">
        Find your university
      </label>
      <input
        id="school-q"
        name="q"
        type="search"
        maxLength={80}
        defaultValue={defaultValue}
        autoFocus={autoFocus}
        placeholder="Find your university"
        autoComplete="off"
        className="min-w-0 flex-1 rounded border border-line bg-surface px-3 py-2 text-base"
      />
      <button type="submit" className="rounded bg-accent px-4 font-semibold text-on-accent hover:bg-accent-hover">
        Search
      </button>
    </form>
  );
}
