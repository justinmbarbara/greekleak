import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSchool, listRankedOrganizations, viewerVotes } from "@/lib/data";
import { readSession } from "@/lib/session";
import { SchoolHeader } from "@/components/school-header";
import { RankingsView } from "@/components/rankings";

type P = PageProps<"/schools/[school]/sororities">;

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const school = await getSchool((await params).school);
  if (!school) return { title: "University not found" };
  return {
    title: `${school.shortName} Sorority Rankings`,
    description: `Anonymous community ratings of sororities at ${school.name}, with the methodology explained.`,
    alternates: { canonical: `/schools/${school.slug}/sororities` },
  };
}

export default async function Page({ params }: P) {
  const school = await getSchool((await params).school);
  if (!school) notFound();
  const orgs = await listRankedOrganizations(school.slug, "sorority");
  const session = await readSession();
  const votes = await viewerVotes(session?.id ?? null, "org", orgs.map((o) => o.id));
  return (
    <>
      <SchoolHeader school={school} active="sororities" />
      <RankingsView school={school} kind="sorority" orgs={orgs} votes={votes} />
    </>
  );
}
