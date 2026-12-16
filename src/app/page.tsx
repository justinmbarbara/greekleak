import Link from "next/link";
import { Suspense } from "react";
import { DirectorySection, DirectorySkeleton } from "@/components/directory-section";

// Home is the university directory. No discussions, rankings or activity
// appear until a visitor picks a campus.
export default function Home() {
  return (
    <div className="mx-auto max-w-2xl">
      <section className="pb-5 pt-8 sm:pb-6 sm:pt-12">
        <h1 className="text-[2rem] font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-[2.75rem]">
          Greek life, unfiltered<span className="text-accent">.</span>
        </h1>
        <p className="mt-3 text-base text-text-2 sm:text-lg">
          Every campus gets its own anonymous board and chapter rankings. No account, no username, no email. Pick your
          school to get in.
        </p>
      </section>
      <Suspense fallback={<DirectorySkeleton />}>
        <DirectorySection />
      </Suspense>
      <p className="mt-4 text-sm text-muted">
        Don’t see your school? Boards are added as we expand.{" "}
        <Link href="/contact" className="link">
          Request one
        </Link>
        <span aria-hidden="true"> · </span>
        <Link href="/rules" className="link">
          Rules
        </Link>
        <span aria-hidden="true"> · </span>
        <Link href="/privacy" className="link">
          Privacy
        </Link>
      </p>
    </div>
  );
}
