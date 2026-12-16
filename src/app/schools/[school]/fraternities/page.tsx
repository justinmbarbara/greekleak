import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSchool, listRankedOrganizations, viewerVotes } from "@/lib/data";
import { readSession } from "@/lib/session";
import { SchoolHeader } from "@/components/school-header";
import { RankingsView } from "@/components/rankings";

type P = PageProps<"/schools/[school]/fraternities">;

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const school = await getSchool((await params).school);
  if (!school) return { title: "University not found" };
  return {
    title: `${school.shortName} Fraternity Rankings`,
    description: `Anonymous community ratings of fraternities at ${school.name}, with the methodology explained.`,
    alternates: { canonical: `/schools/${school.slug}/fraternities` },
  };
}

export default async function Page({ params }: P) {
  const school = await getSchool((await params).school);
  if (!school) notFound();
  const orgs = await listRankedOrganizations(school.slug, "fraternity");
  const session = await readSession();
  const votes = await viewerVotes(session?.id ?? null, "org", orgs.map((o) => o.id));
  return (
    <>
      <SchoolHeader school={school} active="fraternities" />
      <RankingsView school={school} kind="fraternity" orgs={orgs} votes={votes} />
    </>
  );
}
