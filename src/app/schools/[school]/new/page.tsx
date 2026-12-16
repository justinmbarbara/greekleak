import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSchool, listCategories } from "@/lib/data";
import { SchoolHeader } from "@/components/school-header";
import { NewPostForm } from "@/components/new-post-form";

type P = PageProps<"/schools/[school]/new">;

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const school = await getSchool((await params).school);
  return { title: school ? `New post · ${school.shortName}` : "New post", robots: { index: false } };
}

export default async function NewPostPage({ params }: P) {
  const school = await getSchool((await params).school);
  if (!school) notFound();
  const categories = await listCategories();
  return (
    <>
      <SchoolHeader school={school} active="discussion" showNewPost={false} />
      <div className="bleed max-w-2xl border-y border-line bg-surface px-4 py-5 sm:rounded-lg sm:border sm:px-6">
        <h2 className="text-xl font-bold tracking-[-0.02em]">New anonymous post</h2>
        <p className="mt-1 text-sm text-muted">
          Shows as Anonymous. No account, no username. Talk about chapters, not private people.{" "}
          <Link href="/rules" className="link">
            Rules
          </Link>
        </p>
        <NewPostForm schoolSlug={school.slug} categories={categories} cancelHref={`/schools/${school.slug}`} />
      </div>
    </>
  );
}
