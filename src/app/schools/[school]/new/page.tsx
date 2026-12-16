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
      <SchoolHeader school={school} active="discussion" />
      <div className="-mx-3 max-w-3xl border-y border-line bg-surface px-3 py-4 sm:mx-0 sm:rounded sm:border sm:px-4">
        <h2 className="font-serif text-xl font-bold">New anonymous post</h2>
        <p className="mt-1 text-sm text-muted">
          No account needed. Your post shows as “Anonymous”. Follow the{" "}
          <Link href="/rules" className="link">
            community rules
          </Link>
          : opinions about chapters are fine, attacks on private individuals are not.
        </p>
        <NewPostForm schoolSlug={school.slug} categories={categories} />
      </div>
    </>
  );
}
