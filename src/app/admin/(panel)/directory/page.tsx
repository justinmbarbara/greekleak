import { requireAdmin } from "@/lib/admin/auth";
import { directory } from "@/lib/admin/data";
import { addOrgAction, toggleOrgAction, toggleSchoolAction, upsertSchoolAction } from "../../actions";
import { Act, Card } from "../../ui";

const input = "rounded border border-line bg-surface px-2 py-1 text-sm";

export default async function DirectoryPage() {
  const admin = await requireAdmin();
  const { schools, orgs } = await directory();
  const owner = admin.role === "owner";
  return (
    <>
      <Card title="Add or update a university">
        {owner ? (
          <form action={upsertSchoolAction} className="flex flex-wrap gap-2">
            <input name="slug" placeholder="slug (e.g. purdue-university)" required className={input} aria-label="Slug" />
            <input name="name" placeholder="Full name" required className={input} aria-label="Name" />
            <input name="short" placeholder="Short name" required className={input} aria-label="Short name" />
            <input name="city" placeholder="City" required className={input} aria-label="City" />
            <input name="state" placeholder="ST" maxLength={2} required className={`${input} w-14`} aria-label="State" />
            <button className="rounded border border-line px-3 text-sm">Save</button>
          </form>
        ) : (
          <p className="text-sm text-muted">Owner only.</p>
        )}
      </Card>
      <Card title={`Add an organization (verify the chapter is real and currently recognized first)`}>
        {owner ? (
          <form action={addOrgAction} className="flex flex-wrap items-center gap-2">
            <select name="school" className={input} aria-label="University">
              {schools.map((s) => (
                <option key={s.id} value={s.slug}>
                  {s.short_name}
                </option>
              ))}
            </select>
            <select name="kind" className={input} aria-label="Kind">
              <option value="fraternity">Fraternity</option>
              <option value="sorority">Sorority</option>
            </select>
            <input name="name" placeholder="Organization name" required className={input} aria-label="Organization name" />
            <label className="flex items-center gap-1 text-sm">
              <input type="checkbox" name="verified" /> verified
            </label>
            <button className="rounded border border-line px-3 text-sm">Add</button>
          </form>
        ) : (
          <p className="text-sm text-muted">Owner only.</p>
        )}
      </Card>
      <Card title={`Universities (${schools.length})`}>
        <ul className="divide-y divide-line text-sm">
          {schools.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-2 py-1.5">
              <span className="flex-1">
                {s.name} <span className="text-xs text-muted">/{s.slug} · {s.active ? "active" : "hidden"}{s.popular ? " · popular" : ""}</span>
              </span>
              {owner ? (
                <>
                  <Act action={toggleSchoolAction} fields={{ id: s.id, field: "active" }} label={s.active ? "Hide" : "Show"} />
                  <Act action={toggleSchoolAction} fields={{ id: s.id, field: "popular" }} label={s.popular ? "Unfeature" : "Feature"} />
                </>
              ) : null}
            </li>
          ))}
        </ul>
      </Card>
      <Card title={`Organizations (${orgs.length})`}>
        <ul className="divide-y divide-line text-sm">
          {orgs.map((o) => (
            <li key={o.id} className="flex flex-wrap items-center gap-2 py-1.5">
              <span className="flex-1">
                {o.name}{" "}
                <span className="text-xs text-muted">
                  {o.school_slug} · {o.kind} · {o.verified ? "verified" : "UNVERIFIED (hidden)"} · {o.active ? "active" : "inactive"}
                </span>
              </span>
              {owner ? (
                <>
                  <Act action={toggleOrgAction} fields={{ id: o.id, field: "verified" }} label={o.verified ? "Unverify" : "Verify"} />
                  <Act action={toggleOrgAction} fields={{ id: o.id, field: "active" }} label={o.active ? "Deactivate" : "Activate"} />
                </>
              ) : null}
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
