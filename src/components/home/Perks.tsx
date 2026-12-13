import type { Dictionary } from "@/i18n/dictionary";

export function Perks({ dict }: { dict: Dictionary }) {
  const p = dict.home.perks;
  const items = [
    [p.deliveryTitle, p.deliveryText, "M3 7h11v9H3zM14 10h4l3 3v3h-7M6.5 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17.5 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"],
    [p.codTitle, p.codText, "M3 7h18v10H3zM12 15a3 3 0 100-6 3 3 0 000 6zM6 10v4M18 10v4"],
    [p.curatedTitle, p.curatedText, "M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13"],
    [p.supportTitle, p.supportText, "M4 5h16v11H8l-4 4zM8 10h8M8 13h5"],
  ];
  return (
    <section className="border-b border-gold-200 bg-white/60">
      <div className="container-page grid grid-cols-2 gap-6 py-6 lg:grid-cols-4">
        {items.map(([t, d, icon]) => (
          <div key={t} className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-burgundy-50 text-burgundy-700 ring-1 ring-gold-200">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden>
                <path d={icon} />
              </svg>
            </span>
            <div>
              <p className="text-sm font-semibold text-burgundy-800">{t}</p>
              <p className="text-xs text-ink/60">{d}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
