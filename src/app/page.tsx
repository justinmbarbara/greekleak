import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { listRecentlyActiveSchools, listSchools } from "@/lib/data";
import { SchoolSearch } from "@/components/school-search";
import { SchoolList } from "@/components/school-list";
import { Panel } from "@/components/panel";
import { siteConfig } from "@/lib/site";

export default function Home() {
  return (
    <div className="-mx-3 sm:mx-0">
      <section className="border-b border-line bg-surface px-3 py-5 sm:mt-4 sm:rounded sm:border sm:px-5">
        <h1 className="font-serif text-2xl font-extrabold leading-tight sm:text-3xl">{siteConfig.tagline}</h1>
        <p className="mt-1.5 max-w-2xl text-muted">
          Anonymous discussion boards and chapter rankings for Greek life, one board per university. Pick your school and
          start reading. No sign-up, no username, no email.
        </p>
        <div className="mt-4 max-w-xl">
          <SchoolSearch />
        </div>
        <p className="mt-3 text-sm">
          <Link href={`/schools/${siteConfig.launchSchool}`} className="link font-semibold">
            Go to Indiana University Bloomington →
          </Link>
        </p>
      </section>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Suspense fallback={<ListSkeleton title="Popular universities" />}>
          <Popular />
        </Suspense>
        <Suspense fallback={<ListSkeleton title="Recently active" />}>
          <Recent />
        </Suspense>
      </div>

      <Panel title="How it works" className="mt-3">
        <ul className="grid gap-x-6 gap-y-2 px-3 py-3 text-sm sm:grid-cols-3">
          <li>
            <strong>Anonymous by default.</strong> Posts show as “Anonymous”. We don’t ask who you are. We can’t promise
            perfect anonymity; see the <Link href="/privacy" className="link">privacy policy</Link>.
          </li>
          <li>
            <strong>One vote per browser session.</strong> Without accounts we can’t guarantee one vote per person, so we
            layer bot checks and rate limits to keep things fair.
          </li>
          <li>
            <strong>Few, clear rules.</strong> Opinions and criticism are fine. Threats, doxxing, and naming private
            individuals are not. Read the <Link href="/rules" className="link">community rules</Link>.
          </li>
        </ul>
      </Panel>
    </div>
  );
}

async function Popular() {
  await connection();
  const schools = (await listSchools()).filter((s) => s.popular);
  return (
    <Panel title="Popular universities">
      <SchoolList schools={schools} now={new Date()} />
      <p className="border-t border-line px-3 py-2 text-sm">
        <Link href="/schools" className="link">
          All universities
        </Link>
      </p>
    </Panel>
  );
}

async function Recent() {
  await connection();
  const schools = await listRecentlyActiveSchools();
  return (
    <Panel title="Recently active">
      <SchoolList schools={schools} now={new Date()} showActivity />
    </Panel>
  );
}

function ListSkeleton({ title }: { title: string }) {
  return (
    <Panel title={title}>
      <div className="h-72" aria-busy="true" />
    </Panel>
  );
}
