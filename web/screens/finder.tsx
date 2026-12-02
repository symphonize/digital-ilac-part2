// Find a worker by name, ILAC number, BOCW number or mobile, by scanning the QR code, or from the first ten by name.
import Link from "next/link";
import { QrScan } from "@/components/QrScan";
import { SearchBox } from "@/components/SearchBox";
import { slugFor } from "@/lib/pages";
import { bocwState, bocwTone } from "@/lib/bocw";
import type { PersonRow } from "./types";
import { Chip, words } from "./ui";

export async function Finder({ screen, q, people, open, param = "id" }: { screen: string; q: string; people: PersonRow[]; open: boolean; param?: string }) {
  const { f, v, t, name } = await words();
  const path = `/${slugFor(screen)}`;
  const shown = q ? people.slice(0, 20) : people.slice(0, 10);
  return (
    <>
      <div className="toolbar finder">
        <SearchBox path={path} initial={q} label={t("searchWorker")} placeholder={t("searchHint")} button={t("searchWorker")} />
        <QrScan path={path} text={{ scan: t("scanQr"), close: t("closeScan"), code: t("qrCode"), open: t("openWorker"), hint: t("qrHint"), noCamera: t("qrNoCamera"), scanning: t("qrScanning") }} />
      </div>
      {!open && (
        <>
          <h2>{q ? t("searchResults", { n: people.length }) : t("firstTen")}</h2>
          {shown.length === 0 ? <p className="panel">{t("noRecords")}</p> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>{f("name_en")}</th><th>{t("ilacNumber")}</th><th>{f("bocw_number")}</th><th>{f("mobile")}</th><th>{f("status")}</th></tr></thead>
                <tbody>
                  {shown.map((p) => (
                    <tr key={p.id}>
                      <td><Link href={`${path}?${param}=${p.id}`}>{name(p)}</Link></td>
                      <td className="mono">{p.ref}</td>
                      <td>{p.bocw_number ? <span className="mono">{p.bocw_number}</span> : "—"}<br /><Chip value={bocwTone(bocwState(p))} label={v(`bocw_${bocwState(p)}`)} /></td>
                      <td>{p.mobile ?? "—"}</td>
                      <td><Chip value={p.status} label={v(p.status)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  );
}
