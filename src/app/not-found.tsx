import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mt-10 text-center">
      <h1 className="font-serif text-2xl font-extrabold">Not found</h1>
      <p className="mt-2 text-muted">That page doesn’t exist or was removed.</p>
      <p className="mt-4">
        <Link href="/" className="link">
          Back to The Greek Leak
        </Link>
      </p>
    </div>
  );
}
