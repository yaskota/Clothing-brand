const MESSAGES = [
  "Free shipping over ₹999",
  "Design your own tee in the Studio",
  "250 GSM heavyweight cotton",
  "Print on the front and back",
  "Secure payments with UPI, cards & wallets",
];

export function Announcement() {
  const row = [...MESSAGES, ...MESSAGES];
  return (
    <div className="overflow-hidden border-b border-white/10 bg-paper py-2 text-ink" role="region" aria-label="Announcements">
      <div className="marquee">
        {[row, row].map((r, k) => (
          <ul key={k} className="flex flex-none" aria-hidden={k === 1}>
            {r.map((m, i) => (
              <li key={i} className="flex items-center gap-6 px-6 text-[11px] font-bold uppercase tracking-[.16em]">
                {m}
                <span className="h-1 w-1 rounded-full bg-pink-500" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
