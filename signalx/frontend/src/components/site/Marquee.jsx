const WORDS = ["Market context", "Cited evidence", "Bull vs bear", "Threat flags", "Portfolio exposure", "Hypothetical scenarios", "Research only", "No trades"];

export default function Marquee() {
  const row = [...WORDS, ...WORDS];
  return (
    <div data-testid="marquee" className="marquee relative overflow-hidden border-y border-white/10 py-6 md:py-8">
      <div className="marquee-track flex w-max gap-10 whitespace-nowrap">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-3xl md:text-5xl font-bold tracking-tight">
            <span className={i % 2 ? "text-white/90" : "text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.45)]"}>{w}</span>
            <span className="text-emerald-300 text-2xl">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
