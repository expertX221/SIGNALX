import { AlertTriangle, ExternalLink, RefreshCw, Inbox } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { STALE_MS } from "@/lib/api";

export const Panel = ({ title, kicker, actions, children, className = "", testid, bodyClass = "p-5" }) => (
  <section data-testid={testid} className={`sx-panel min-w-0 rounded-2xl ${className}`}>
    {(title || actions) && (
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-3.5">
        <div>
          {kicker && <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300/90">{kicker}</p>}
          {title && <h2 className="font-display text-base sm:text-lg font-bold text-white">{title}</h2>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </header>
    )}
    <div className={bodyClass}>{children}</div>
  </section>
);

const MODES = {
  sample: ["Sample data", "border-violet-400/40 bg-violet-500/10 text-violet-200"],
  live: ["Live", "border-emerald-300/40 bg-emerald-400/10 text-emerald-200"],
  cached: ["Cached", "border-amber-300/40 bg-amber-300/10 text-amber-200"],
  simulated: ["Simulated", "border-cyan-300/40 bg-cyan-400/10 text-cyan-200"],
};

export const Badge = ({ mode = "sample", children, testid }) => {
  const [label, cls] = MODES[mode] || MODES.sample;
  return (
    <span data-testid={testid} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider ${cls}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />{children || label}
    </span>
  );
};

export const modeOf = (q) => (q.stale || (q.fetchedAt && Date.now() - q.fetchedAt > STALE_MS) ? "cached" : q.data?.data_mode === "live" ? "live" : "sample");

export function StateView({ q, children, empty, isEmpty, rows = 3, testid }) {
  if (q.loading && !q.data) {
    return (
      <div data-testid={`${testid || "state"}-loading`} className="flex flex-col gap-3" aria-busy="true">
        {Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-10 w-full rounded-xl bg-white/[0.05]" />)}
      </div>
    );
  }
  if (q.error && !q.data) {
    return (
      <div data-testid={`${testid || "state"}-error`} role="alert" className="flex flex-col items-start gap-3 rounded-xl border border-rose-400/30 bg-rose-500/[0.06] p-4 text-sm text-rose-100">
        <span className="flex items-center gap-2"><AlertTriangle className="h-4 w-4" />{q.error}</span>
        <button onClick={q.reload} className="sx-btn-ghost inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs"><RefreshCw className="h-3.5 w-3.5" />Try again</button>
      </div>
    );
  }
  if (isEmpty?.(q.data)) {
    return <p data-testid={`${testid || "state"}-empty`} className="flex items-center gap-2 py-6 text-sm text-zinc-400"><Inbox className="h-4 w-4" />{empty || "Nothing here yet."}</p>;
  }
  return (
    <>
      {q.stale && (
        <div role="status" className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/30 bg-amber-300/[0.06] px-3 py-2 text-xs text-amber-100">
          <span>Showing cached data from {new Date(q.fetchedAt).toLocaleTimeString()}. Refresh failed: {q.error}</span>
          <button onClick={q.reload} className="underline underline-offset-2">Retry</button>
        </div>
      )}
      {children}
    </>
  );
}

export const SourceLink = ({ href, children, testid }) => (
  <a data-testid={testid} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-cyan-300 underline decoration-cyan-300/40 underline-offset-2 hover:decoration-cyan-300">
    {children}<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span>
  </a>
);

export const Delta = ({ v, suffix = "%" }) => (
  <span className={`font-mono tabular-nums ${v > 0 ? "text-emerald-300" : v < 0 ? "text-rose-300" : "text-zinc-300"}`}>{v > 0 ? "+" : ""}{typeof v === "number" ? v.toFixed(2) : "—"}{suffix}</span>
);

export function Spark({ data = [], className = "h-8 w-24" }) {
  if (data.length < 2) return null;
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${30 - ((v - min) / (max - min || 1)) * 28}`).join(" ");
  const up = data[data.length - 1] >= data[0];
  return (
    <svg viewBox="0 0 100 32" className={className} preserveAspectRatio="none" aria-hidden="true">
      <polyline points={pts} fill="none" stroke={up ? "#6EE7B7" : "#FB7185"} strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export const Stat = ({ label, value, sub, testid }) => (
  <div data-testid={testid} className="min-w-0 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">{label}</p>
    <p className="mt-1.5 break-words font-display text-lg sm:text-2xl font-bold tabular-nums text-white">{value}</p>
    {sub && <div className="mt-1 text-xs">{sub}</div>}
  </div>
);

export const PageHead = ({ kicker, title, children, badges }) => (
  <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-cyan-300">{kicker}</p>
      <h1 className="font-display mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white">{title}</h1>
      {children && <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-300">{children}</p>}
    </div>
    {badges && <div className="flex flex-wrap gap-2">{badges}</div>}
  </div>
);

export const SymbolSelect = ({ symbols, value, onChange, testid = "symbol-select" }) => (
  <label className="flex items-center gap-2 text-sm text-zinc-300">
    <span className="sr-only">Symbol</span>
    <select data-testid={testid} value={value} onChange={(e) => onChange(e.target.value)} className="sx-input rounded-full px-3 py-1.5 text-sm">
      {symbols.map((s) => <option key={s.symbol} value={s.symbol}>{s.symbol} · {s.name}</option>)}
    </select>
  </label>
);
