import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { postComments, searchPosts } from "@/lib/admin/data";
import { restrictAuthorAction, setPostFlagAction, setStatusAction } from "../../actions";
import { Act, Card, when } from "../../ui";

export default async function ContentPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : undefined;
  const removed = sp.removed === "1";
  const open = typeof sp.post === "string" ? sp.post : undefined;
  const [posts, comments] = await Promise.all([searchPosts(q || undefined, removed), open ? postComments(open) : []]);
  return (
    <>
      <form className="mb-3 flex flex-wrap gap-2 text-sm" role="search">
        <input name="q" defaultValue={q} placeholder="Search text or post #id" aria-label="Search posts" className="min-w-0 flex-1 rounded border border-line bg-surface px-2 py-1.5" />
        <label className="flex items-center gap-1">
          <input type="checkbox" name="removed" value="1" defaultChecked={removed} /> removed only
        </label>
        <button className="rounded border border-line px-3">Search</button>
      </form>
      <Card title={`Posts (${posts.length})`}>
        <ul className="divide-y divide-line">
          {posts.map((p) => (
            <li key={p.id} className="py-2 text-sm">
              <p className="text-xs text-muted">
                #{p.id} · {p.school_slug} · {when(p.created_at)} · score {p.score} · {p.comment_count} replies
                {p.status === "removed" ? <strong className="text-accent"> · REMOVED</strong> : null}
                {p.locked ? " · locked" : ""}
                {p.ads_disabled ? " · no ads" : ""}
              </p>
              <p className="font-semibold">
                <Link className="link" href={`/schools/${p.school_slug}/posts/${p.id}`} target="_blank">
                  {p.title}
                </Link>
              </p>
              <p className="ugc text-muted">{p.body}</p>
              <div className="mt-1 flex flex-wrap gap-2">
                {p.status === "visible" ? (
                  <Act action={setStatusAction} fields={{ type: "post", id: p.id, status: "removed" }} label="Remove" danger withReason />
                ) : (
                  <Act action={setStatusAction} fields={{ type: "post", id: p.id, status: "visible" }} label="Restore" withReason />
                )}
                <Act action={setPostFlagAction} fields={{ id: p.id, flag: p.locked ? "unlock" : "lock" }} label={p.locked ? "Unlock" : "Lock"} />
                <Act action={setPostFlagAction} fields={{ id: p.id, flag: p.ads_disabled ? "ads_enable" : "ads_disable" }} label={p.ads_disabled ? "Allow ads" : "No ads on this post"} />
                {p.has_author ? <Act action={restrictAuthorAction} fields={{ type: "post", id: p.id, hours: "72" }} label="Restrict author 72h" danger withReason /> : null}
                <Link href={`/admin/content?post=${p.id}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className="text-xs underline">
                  Replies
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </Card>
      {open ? (
        <Card title={`Replies on post #${open}`}>
          <ul className="divide-y divide-line">
            {comments.map((c) => (
              <li key={c.id} className="py-2 text-sm">
                <p className="text-xs text-muted">
                  #{c.id} · {when(c.created_at)} · score {c.score}
                  {c.status === "removed" ? <strong className="text-accent"> · REMOVED</strong> : null}
                </p>
                <p className="ugc">{c.body}</p>
                <div className="mt-1 flex flex-wrap gap-2">
                  {c.status === "visible" ? (
                    <Act action={setStatusAction} fields={{ type: "comment", id: c.id, status: "removed" }} label="Remove" danger withReason />
                  ) : (
                    <Act action={setStatusAction} fields={{ type: "comment", id: c.id, status: "visible" }} label="Restore" withReason />
                  )}
                  {c.has_author ? <Act action={restrictAuthorAction} fields={{ type: "comment", id: c.id, hours: "72" }} label="Restrict author 72h" danger withReason /> : null}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </>
  );
}
