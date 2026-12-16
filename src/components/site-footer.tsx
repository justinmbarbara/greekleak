import Link from "next/link";

const links = [
  { href: "/about", label: "About" },
  { href: "/rules", label: "Community rules" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/contact", label: "Contact" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface text-sm text-muted">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-3 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-4 gap-y-1">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-text hover:underline">
              {l.label}
            </Link>
          ))}
        </nav>
        <p>Independent. Not affiliated with any university or Greek organization.</p>
      </div>
    </footer>
  );
}
