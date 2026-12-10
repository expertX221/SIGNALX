import { Suspense, lazy, useEffect, useState } from "react";
import { Plus, Trash2, Stethoscope, Download, AlertTriangle } from "lucide-react";
import { SceneCanvas } from "@/components/three/SceneCanvas";
import RiskTerrain from "@/components/three/RiskTerrain";
import { apiSend, fmt } from "@/lib/api";
import { money, useSettings } from "@/lib/settings";
import { Badge, Delta, PageHead, Panel, Stat, modeOf } from "@/components/app/kit";

const Plot = lazy(() => import("@/components/app/Plot"));
const DEFAULT = { rows: [], cash: 0 };
const VALID_SYMBOLS = ["RELIANCE.NS", "TCS.NS", "INFY.NS", "HDFCBANK.NS", "ICICIBANK.NS"];
const FILTERS = ["Concentration", "Volatility", "Largest positions"];
const FTYPE = { Concentration: "concentration", Volatility: "volatility", "Largest positions": "largest" };
const COLORS = ["#34F5A6", "#22D3EE", "#A78BFA", "#FBBF24", "#FB7185", "#60A5FA", "#F0ABFC", "#94A3B8"];

export const loadHoldings = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("sx-portfolio"));
    if (!saved) return DEFAULT;
    return { ...DEFAULT, ...saved, rows: (saved.rows || []).filter((row) => VALID_SYMBOLS.includes(row.symbol)) };
  } catch { return DEFAULT; }
};

export default function Portfolio({ symbols }) {
  const { prefs } = useSettings();
  const cur = prefs.currency;
  const options = symbols.filter((s) => s.currency === "INR");
  const [pf, setPf] = useState(loadHoldings);
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [filters, setFilters] = useState(FILTERS);
  useEffect(() => { localStorage.setItem("sx-portfolio", JSON.stringify(pf)); }, [pf]);

  const rows = pf.rows;
  const setRow = (i, k, v) => setPf((p) => ({ ...p, rows: p.rows.map((x, j) => (j === i ? { ...x, [k]: k === "symbol" ? v : Number(v) } : x)) }));
  const valid = rows.length > 0 && rows.every((r) => r.quantity > 0 && r.avg_cost > 0) && pf.cash >= 0;
  const review = async () => {
    setBusy(true); setErr(null);
    try { setRes(await apiSend("/portfolio/analyze", "POST", { holdings: rows, cash: pf.cash || 0 })); } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  useEffect(() => { if (rows.length) review(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const exportCsv = () => {
    const lines = [["Symbol", "Sector", "Quantity", "Avg cost", "Price", "Value", "Weight %", "P&L %"], ...res.positions.map((p) => [p.symbol, p.sector, p.quantity, p.avg_cost, p.price, p.value, p.weight_pct, p.pnl_pct]), ["Cash", "", "", "", "", res.cash, res.cash_pct, ""], [], ["Total value", res.total_value], ["Weighted historical return %", res.est_return_1y_pct], ...res.flags.map((f) => ["Flag", f.title])];
    const blob = new Blob([lines.map((l) => l.join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "signalx-portfolio-summary.csv"; a.click();
    URL.revokeObjectURL(a.href);
  };
  const flags = res ? res.flags.filter((f) => filters.some((x) => FTYPE[x] === f.type)) : [];

  return (
    <div>
      <PageHead kicker="Portfolio doctor" title="Holdings check-up" badges={<Badge mode={res ? modeOf({ data: res }) : "live"} testid="portfolio-mode">YFinance prices</Badge>}>Add your positions and average costs. Live prices are fetched for your review; submitted portfolio inputs stay in this browser.</PageHead>
      <div className="grid gap-5 lg:grid-cols-12">
        <Panel testid="holdings-panel" className="lg:col-span-5" kicker="Your holdings" title={`${rows.length} positions`} actions={<button data-testid="add-holding" onClick={() => setPf((p) => ({ ...p, rows: [...p.rows, { symbol: options[0]?.symbol || "RELIANCE.NS", quantity: 10, avg_cost: 0 }] }))} className="sx-btn-ghost inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs"><Plus className="h-3.5 w-3.5" />Add holding</button>}>
          <div className="grid grid-cols-[1.3fr_1fr_1fr_auto] gap-2 px-1 text-[11px] uppercase tracking-wider text-zinc-400"><span>Ticker</span><span>Quantity</span><span>Avg cost ₹</span><span className="w-8" /></div>
          <div className="mt-2 flex flex-col gap-2">
            {rows.map((r, i) => (
              <div key={i} className="grid grid-cols-[1.3fr_1fr_1fr_auto] items-center gap-2">
                <select aria-label={`Ticker ${i + 1}`} data-testid={`holding-symbol-${i}`} value={r.symbol} onChange={(e) => setRow(i, "symbol", e.target.value)} className="sx-input rounded-lg px-2 py-2 text-sm">{options.map((s) => <option key={s.symbol}>{s.symbol}</option>)}</select>
                <input aria-label={`Quantity ${i + 1}`} data-testid={`holding-qty-${i}`} type="number" min="0" value={r.quantity} onChange={(e) => setRow(i, "quantity", e.target.value)} className="sx-input rounded-lg px-2 py-2 text-sm" />
                <input aria-label={`Average cost ${i + 1}`} data-testid={`holding-cost-${i}`} type="number" min="0" value={r.avg_cost} onChange={(e) => setRow(i, "avg_cost", e.target.value)} className="sx-input rounded-lg px-2 py-2 text-sm" />
                <button aria-label={`Remove ${r.symbol}`} data-testid={`holding-remove-${i}`} onClick={() => setPf((p) => ({ ...p, rows: p.rows.filter((_, j) => j !== i) }))} className="grid h-8 w-8 place-items-center rounded-lg text-zinc-400 hover:bg-rose-500/10 hover:text-rose-300"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          <label className="mt-4 block text-sm text-zinc-300">Cash balance (₹)<input data-testid="cash-input" type="number" min="0" value={pf.cash} onChange={(e) => setPf((p) => ({ ...p, cash: Number(e.target.value) }))} className="sx-input mt-1 w-full rounded-lg px-3 py-2" /></label>
          {!valid && <p className="mt-2 text-xs text-amber-300">Add at least one holding; quantity, cost and cash can't be negative or zero.</p>}
          <div className="mt-4 flex gap-2">
            <button data-testid="review-portfolio" disabled={!valid || busy} onClick={review} className="sx-btn inline-flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold disabled:opacity-50"><Stethoscope className="h-4 w-4" />{busy ? "Reviewing…" : "Review portfolio"}</button>
            <button data-testid="export-summary" disabled={!res} onClick={exportCsv} className="sx-btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm disabled:opacity-50"><Download className="h-4 w-4" />Export summary</button>
          </div>
          {err && <p role="alert" data-testid="portfolio-error" className="mt-3 text-sm text-rose-300">{err}</p>}
        </Panel>
        <Panel testid="terrain-panel" className="lg:col-span-7" kicker="Risk terrain" title="Block size = weight · red peaks = risk" bodyClass="p-3">
          <SceneCanvas className="h-[300px] sm:h-[360px]" camera={{ position: [0, 3, 8], fov: 45 }} testid="risk-terrain-canvas"><RiskTerrain positions={res?.positions ?? []} /></SceneCanvas>
        </Panel>
        {res && (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:col-span-12" data-testid="portfolio-summary">
              <Stat label="Total value" value={money(res.total_value, cur)} testid="pf-total" />
              <Stat label="Unrealised P&L" value={money(res.total_pnl, cur)} />
              <Stat label="Cash" value={`${res.cash_pct}%`} sub={<span className="text-zinc-400">{money(res.cash, cur)}</span>} />
              <Stat label="Weighted historical return" value={<Delta v={res.est_return_1y_pct} />} sub={<span className="text-zinc-400">Trailing provider data · portfolio beta not estimated</span>} />
            </div>
            <Panel testid="allocation-panel" className="lg:col-span-4" kicker="Allocation" title="Holdings + cash">
              <Suspense fallback={<div className="h-[280px]" />}>
                <Plot height={280} data={[{ type: "pie", hole: 0.62, labels: [...res.positions.map((p) => p.symbol), "Cash"], values: [...res.positions.map((p) => p.value), res.cash], marker: { colors: COLORS }, textinfo: "label+percent", textfont: { color: "#fff", size: 11 }, hovertemplate: "%{label}: %{percent}<extra></extra>" }]} layout={{ showlegend: false, margin: { l: 0, r: 0, t: 0, b: 0 }, hovermode: "closest" }} />
              </Suspense>
            </Panel>
            <Panel testid="positions-panel" className="lg:col-span-8" kicker="Holdings table" title="Weights and performance" bodyClass="p-0">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="text-xs text-zinc-400"><tr className="border-b border-white/[0.06]"><th className="px-5 py-2.5 font-normal">Ticker</th><th className="font-normal">Qty</th><th className="font-normal">Price</th><th className="font-normal">Value</th><th className="font-normal">Weight</th><th className="font-normal">Today</th><th className="pr-5 font-normal">P&L</th></tr></thead>
                  <tbody>{res.positions.map((p) => <tr key={p.symbol} className="border-b border-white/[0.04]"><td className="px-5 py-3"><span className="font-mono text-white">{p.symbol}</span><span className="block text-xs text-zinc-400">{p.sector}</span></td><td className="font-mono text-zinc-200">{p.quantity}</td><td className="font-mono text-zinc-200">{fmt(p.price)}</td><td className="font-mono text-zinc-200">{money(p.value, cur)}</td><td className={`font-mono ${p.weight_pct > 25 ? "text-rose-300" : "text-zinc-200"}`}>{p.weight_pct.toFixed(1)}%</td><td><Delta v={p.day_change_pct} /></td><td className="pr-5"><Delta v={p.pnl_pct} /></td></tr>)}</tbody>
                </table>
              </div>
            </Panel>
            <Panel testid="flags-panel" className="lg:col-span-12" kicker="Risk flags" title={`${flags.length} shown`} actions={<div className="flex flex-wrap gap-1.5">{FILTERS.map((f) => <button key={f} data-testid={`risk-filter-${FTYPE[f]}`} aria-pressed={filters.includes(f)} onClick={() => setFilters((a) => (a.includes(f) ? a.filter((x) => x !== f) : [...a, f]))} className="sx-chip rounded-full px-3 py-1 text-xs">{f}</button>)}</div>}>
              {flags.length ? <ul className="grid gap-2 md:grid-cols-2">{flags.map((f, i) => <li key={i} className={`flex gap-3 rounded-xl border p-3 text-sm ${f.level === "high" ? "border-rose-400/30 bg-rose-500/[0.06]" : f.level === "medium" ? "border-amber-300/30 bg-amber-300/[0.05]" : "border-cyan-300/20 bg-cyan-400/[0.04]"}`}><AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" /><span><span className="text-white">{f.title}</span><span className="block text-zinc-300">{f.detail}</span></span></li>)}</ul> : <p className="text-sm text-zinc-400">No flags for the selected filters.</p>}
              <p className="mt-3 text-xs text-zinc-400">Flags highlight risk for research. They are not recommendations to buy or sell.</p>
            </Panel>
          </>
        )}
      </div>
    </div>
  );
}
