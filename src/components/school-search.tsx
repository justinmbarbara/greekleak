import { SearchIcon } from "./icons";

export function SchoolSearch({ defaultValue, autoFocus = false, size = "md" }: { defaultValue?: string; autoFocus?: boolean; size?: "md" | "lg" }) {
  const lg = size === "lg";
  return (
    <form action="/schools" method="get" role="search" className="flex gap-2">
      <label htmlFor="school-q" className="sr-only">
        Find your university
      </label>
      <div className="relative min-w-0 flex-1">
        <SearchIcon size={lg ? 20 : 18} className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted ${lg ? "left-4" : "left-3"}`} />
        <input
          id="school-q"
          name="q"
          type="search"
          maxLength={80}
          defaultValue={defaultValue}
          autoFocus={autoFocus}
          placeholder="Find your university"
          autoComplete="off"
          enterKeyHint="search"
          className={`w-full rounded-full border border-line-strong bg-surface text-base text-text placeholder:text-muted focus:border-[var(--focus)] focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--focus)_22%,transparent)] focus:outline-none ${
            lg ? "h-13 pl-12 pr-4 text-[1.0625rem]" : "h-11 pl-10 pr-3"
          }`}
        />
      </div>
      <button type="submit" className={`btn btn-primary rounded-full ${lg ? "h-13 px-6 text-base" : "h-11 px-5"}`}>
        Search
      </button>
    </form>
  );
}
