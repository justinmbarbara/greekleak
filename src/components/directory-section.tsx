import { connection } from "next/server";
import { listSchools } from "@/lib/data";
import { SchoolDirectory } from "./school-directory";

/** Server half of the directory: loads every active school (names and places only). */
export async function DirectorySection({ q, autoFocus = false }: { q?: string; autoFocus?: boolean }) {
  await connection();
  const schools = (await listSchools()).map(({ slug, name, shortName, city, state }) => ({ slug, name, shortName, city, state }));
  return <SchoolDirectory schools={schools} initialQuery={q ?? ""} autoFocus={autoFocus} />;
}

export function DirectorySkeleton() {
  return (
    <div aria-busy="true">
      <div className="h-13 rounded-full border border-line-strong bg-surface" />
      <div className="bleed mt-5 h-96 animate-pulse bg-surface sm:rounded-lg" />
    </div>
  );
}
