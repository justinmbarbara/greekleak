import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { listSchools } from "@/lib/data";
import { SchoolSearch } from "@/components/school-search";
import { SchoolList } from "@/components/school-list";
import { Panel } from "@/components/panel";
import { first } from "@/lib/params";

export const metadata: Metadata = {
  title: "Universities",
  description: "Find your university's anonymous Greek life discussion board.",
  alternates: { canonical: "/schools" },
};

export default function SchoolsPage({ searchParams }: PageProps<"/schools">) {
  return (
    <div className="max-w-3xl">
      <div className="pb-4 pt-6 sm:pt-8">
        <h1 className="mb-3 text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">Find your campus</h1>
        <Suspense fallback={<SchoolSearch />}>
          <SearchBox searchParams={searchParams} />
        </Suspense>
      </div>
      <Suspense fallback={<Panel className="bleed"><div className="h-96" aria-busy="true" /></Panel>}>
        <Results searchParams={searchParams} />
      </Suspense>
      <p className="mt-4 text-sm text-muted">
        Don’t see your school? Boards are added as we expand.{" "}
        <Link href="/contact" className="link">
          Request one
        </Link>
      </p>
    </div>
  );
}

async function SearchBox({ searchParams }: { searchParams: PageProps<"/schools">["searchParams"] }) {
  const q = first((await searchParams).q)?.slice(0, 80);
  return <SchoolSearch defaultValue={q} />;
}

async function Results({ searchParams }: { searchParams: PageProps<"/schools">["searchParams"] }) {
  const q = first((await searchParams).q)?.slice(0, 80);
  const schools = (await listSchools({ q })).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <Panel title={q ? `${schools.length} ${schools.length === 1 ? "result" : "results"} for “${q}”` : `All universities · ${schools.length}`} className="bleed">
      <div className="pb-2">
        <SchoolList schools={schools} now={new Date()} empty="No universities match that. Try the city or a short name like “IU”." />
      </div>
    </Panel>
  );
}
