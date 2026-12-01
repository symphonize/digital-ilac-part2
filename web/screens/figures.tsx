/** The figure tiles at the top of a dashboard or screen. */
export function Figures({ items }: { items: [label: string, value: number | string, alert?: boolean][] }) {
  return (
    <ul className="counts">
      {items.map(([label, value, alert]) => <li key={label} className={alert && value ? "panel alert-figure" : "panel"}><strong>{value}</strong><span>{label}</span></li>)}
    </ul>
  );
}
