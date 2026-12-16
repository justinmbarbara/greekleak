import type { Metadata } from "next";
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
    <div className="-mx-3 sm:mx-0">
      <div className="px-3 pb-3 pt-4 sm:px-0">
        <h1 className="mb-2 font-serif text-2xl font-extrabold">Universities</h1>
        <Suspense fallback={<SchoolSearch />}>
          <SearchBox searchParams={searchParams} />
        </Suspense>
      </div>
      <Suspense fallback={<Panel><div className="h-96" aria-busy="true" /></Panel>}>
        <Results searchParams={searchParams} />
      </Suspense>
      <p className="mt-3 px-3 text-sm text-muted sm:px-0">
        Don’t see your school? Boards are added as we expand. Use the contact page to request one.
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
    <Panel title={q ? `Results for “${q}”` : "All universities"}>
      <SchoolList schools={schools} now={new Date()} />
    </Panel>
  );
}
