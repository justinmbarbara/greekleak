import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-3xl font-extrabold tracking-[-0.03em]">Not found</h1>
      <p className="mt-2 text-muted">That page doesn’t exist, or it was removed.</p>
      <p className="mt-6 flex justify-center gap-2">
        <Link href="/" className="btn btn-primary rounded-full">
          Home
        </Link>
        <Link href="/schools" className="btn btn-secondary rounded-full">
          Find a university
        </Link>
      </p>
    </div>
  );
}
