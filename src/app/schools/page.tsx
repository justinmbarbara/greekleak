import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DirectorySection, DirectorySkeleton } from "@/components/directory-section";
import { first } from "@/lib/params";

export const metadata: Metadata = {
  title: "Universities",
  description: "Find your university's anonymous Greek life discussion board.",
  alternates: { canonical: "/schools" },
};

export default function SchoolsPage({ searchParams }: PageProps<"/schools">) {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="pb-5 pt-6 sm:pt-10">
        <h1 className="text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">Choose your university</h1>
        <p className="mt-1 text-sm text-muted">Each campus has its own board and rankings.</p>
      </div>
      <Suspense fallback={<DirectorySkeleton />}>
        <Directory searchParams={searchParams} />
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

async function Directory({ searchParams }: { searchParams: PageProps<"/schools">["searchParams"] }) {
  const q = first((await searchParams).q)?.slice(0, 80);
  return <DirectorySection q={q} autoFocus={Boolean(q)} />;
}
