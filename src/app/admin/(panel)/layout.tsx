import Link from "next/link";
import { logoutAction } from "../actions";


const nav = [
  ["/admin", "Overview"],
  ["/admin/reports", "Reports"],
  ["/admin/content", "Content"],
  ["/admin/votes", "Votes"],
  ["/admin/directory", "Schools & orgs"],
  ["/admin/ads", "Ads"],
  ["/admin/log", "Log"],
] as const;

export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-3">
      <nav aria-label="Admin" className="flex flex-wrap items-center gap-1 border-b border-line pb-2 text-sm">
        <span className="mr-2 font-bold uppercase tracking-wide text-accent">Admin</span>
        {nav.map(([href, label]) => (
          <Link key={href} href={href} className="rounded px-2 py-1 hover:bg-surface-2">
            {label}
          </Link>
        ))}
        <form action={logoutAction} className="ml-auto">
          <button className="rounded px-2 py-1 text-muted hover:bg-surface-2">Log out</button>
        </form>
      </nav>
      <div className="mt-3">{children}</div>
    </div>
  );
}
