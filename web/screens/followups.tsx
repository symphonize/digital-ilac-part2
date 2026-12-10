// Development plan follow-ups for the person named as responsible, shown in their work queue.
import Link from "next/link";
import { read } from "@/lib/api";
import { slugFor } from "@/lib/pages";
import { canOpen, type Role } from "@/lib/roles";
import type { FollowUp } from "./types";
import { Chip, words } from "./ui";

export { FOLLOW_UP_ROLES } from "@/lib/roles";

export async function FollowUps({ role, limit }: { role: Role; limit?: number }) {
  const [rows, { f, t, name, date }] = await Promise.all([read<FollowUp[]>("list_follow_ups"), words()]);
  const shown = limit ? rows.slice(0, limit) : rows;
  const link = canOpen(role, "S13");
  return (
    <>
      <h2>{t("followUpsDue", { n: rows.length })}</h2>
      {shown.length === 0 ? <p className="panel">{t("noFollowUps")}</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>{f("follow_up")}</th><th>{f("worker_ref")}</th><th>{f("goal")}</th><th>{f("action")}</th><th>{f("status")}</th><th /></tr></thead>
            <tbody>
              {shown.map((i) => (
                <tr key={i.id}>
                  <td>{date(i.follow_up)}</td>
                  <td>{link ? <Link href={`/${slugFor("S13")}?id=${i.person_id}`}>{name(i)}</Link> : name(i)}<br /><span className="muted mono">{i.worker_ref} · {i.plan}</span></td>
                  <td>{i.goal}{i.beneficiary && <><br /><span className="muted">{i.beneficiary}</span></>}</td><td>{i.action}{i.escalation && <><br /><span className="muted">{i.escalation}</span></>}</td>
                  <td><Chip value={i.overdue ? "rejected" : "pending"} label={t(i.overdue ? "followUpOverdue" : "followUpOpen")} /></td>
                  <td><Link className="btn btn-small" href={`/${slugFor("S03")}?action=${i.id}`}>{t("openRequest")}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
