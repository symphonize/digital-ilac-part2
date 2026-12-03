export function PageBanner({ title, lede }: { title: string; lede?: string }) {
  return (
    <div className="banner">
      <div className="container"><h1>{title}</h1>{lede && <p>{lede}</p>}</div>
    </div>
  );
}
