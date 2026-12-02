import Link from "next/link";

/** The figure tiles at the top of a dashboard or screen. A tile with an address opens the list it counts. */
export function Figures({ items, hrefs = [] }: { items: [label: string, value: number | string, alert?: boolean][]; hrefs?: (string | undefined)[] }) {
  return (
    <ul className="counts">
      {items.map(([label, value, alert], i) => {
        const inside = <><strong>{value}</strong><span>{label}</span></>;
        return (
          <li key={label} className={alert && value ? "panel alert-figure" : "panel"}>
            {hrefs[i] ? <Link href={hrefs[i]!} className="figure-link">{inside}</Link> : inside}
          </li>
        );
      })}
    </ul>
  );
}
