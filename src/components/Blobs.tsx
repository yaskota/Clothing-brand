type Blob = { className: string; color: string; opacity?: number };
export function Blobs({ items }: { items: Blob[] }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((b, i) => (
        <div key={i} className={`blob ${b.className}`} style={{ background: b.color, opacity: b.opacity ?? 0.4 }} />
      ))}
    </div>
  );
}
