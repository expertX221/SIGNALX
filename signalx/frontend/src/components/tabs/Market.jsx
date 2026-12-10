import { Suspense, lazy, useState } from "react";
import { SceneCanvas } from "@/components/three/SceneCanvas";
import MarketCity from "@/components/three/MarketCity";
import { useApi, fmt } from "@/lib/api";
import { useSettings } from "@/lib/settings";
import { Badge, Delta, PageHead, Panel, SourceLink, Stat, StateView, modeOf } from "@/components/app/kit";

const Plot = lazy(() => import("@/components/app/Plot"));
const RANGES = ["1D", "1W", "1M", "3M", "6M", "1Y"];
const MODES = ["Line", "Candlestick", "Volume"];
const INDS = ["SMA 20", "SMA 50", "Volatility", "Volume"];
const TAG = { Announcement: "text-emerald-300", News: "text-cyan-300", Flagged: "text-rose-300" };

function traces(pts, mode, inds) {
  const x = pts.map((p) => p.date);
  const t = [];
  if (mode === "Candlestick") t.push({ type: "candlestick", x, open: pts.map((p) => p.open), high: pts.map((p) => p.high), low: pts.map((p) => p.low), close: pts.map((p) => p.close), name: "Price", increasing: { line: { color: "#34F5A6" } }, decreasing: { line: { color: "#FB7185" } } });
  if (mode === "Line") t.push({ type: "scatter", mode: "lines", x, y: pts.map((p) => p.close), name: "Close", line: { color: "#22D3EE", width: 2 } });
  if (mode !== "Volume") {
    if (inds.includes("SMA 20")) t.push({ type: "scatter", mode: "lines", x, y: pts.map((p) => p.sma20), name: "SMA 20", line: { color: "#A78BFA", width: 1.5 } });
    if (inds.includes("SMA 50")) t.push({ type: "scatter", mode: "lines", x, y: pts.map((p) => p.sma50), name: "SMA 50", line: { color: "#FBBF24", width: 1.5, dash: "dot" } });
    if (inds.includes("Volatility")) t.push({ type: "scatter", mode: "lines", x, y: pts.map((p) => p.volatility), name: "Volatility %", yaxis: "y2", line: { color: "#F0ABFC", width: 1 } });
  }
  if (mode === "Volume" || inds.includes("Volume")) t.push({ type: "bar", x, y: pts.map((p) => p.volume), name: "Volume", yaxis: mode === "Volume" ? "y" : "y3", marker: { color: pts.map((p) => (p.close >= p.open ? "rgba(52,245,166,0.45)" : "rgba(251,113,133,0.45)")) } });
  return t;
}

export default function Market({ symbol, setSymbol, symbols }) {
  const { prefs } = useSettings();
  const [range, setRange] = useState(prefs.chartRange);
  const [mode, setMode] = useState(prefs.chartMode);
  const [inds, setInds] = useState(["SMA 20", "SMA 50"]);
  const [hover, setHover] = useState(null);
  const m = useApi(`/market/${symbol}?range=${range}`);
  const pts = Array.isArray(m.data?.points) ? m.data.points : [];
  const q = m.data?.quote;
  const last40 = pts.slice(-40);
  const hp = hover != null ? last40[hover] : null;
  const toggle = (i) => setInds((a) => (a.includes(i) ? a.filter((x) => x !== i) : [...a, i]));

  return (
    <div>
      <PageHead kicker="Market intelligence" title={q ? `${q.name} (${q.symbol})` : symbol} badges={<Badge mode={modeOf(m)} testid="market-mode" />}>Search a symbol in the top bar or pick one from your watchlist.</PageHead>
      <div className="mb-5 flex flex-wrap gap-1.5" role="group" aria-label="Watchlist">
        {symbols.map((s) => <button key={s.symbol} data-testid={`watch-select-${s.symbol}`} aria-pressed={s.symbol === symbol} onClick={() => setSymbol(s.symbol)} className="sx-chip rounded-full px-3 py-1 font-mono text-xs">{s.symbol}</button>)}
      </div>
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:col-span-12" data-testid="market-summary">
          <Stat label="Price" value={q ? `${fmt(q.price)} ${q.currency}` : "—"} />
          <Stat label="Daily change" value={q ? <Delta v={q.change_pct} /> : "—"} />
          <Stat label={`${range} return`} value={<Delta v={m.data?.period_return_pct} />} testid="period-return" />
          <Stat label={`${range} range`} value={m.data ? `${fmt(m.data.period_low, 0)}–${fmt(m.data.period_high, 0)}` : "—"} />
        </div>
        <Panel testid="chart-panel" className="lg:col-span-8" kicker="Price chart" title={`${mode} · ${range}`} actions={
          <div className="flex flex-wrap gap-1.5">
            {RANGES.map((r) => <button key={r} data-testid={`range-${r}`} aria-pressed={range === r} onClick={() => setRange(r)} className="sx-chip rounded-full px-2.5 py-1 font-mono text-xs">{r}</button>)}
          </div>
        }>
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            {MODES.map((x) => <button key={x} data-testid={`mode-${x}`} aria-pressed={mode === x} onClick={() => setMode(x)} className="sx-chip rounded-full px-3 py-1 text-xs">{x}</button>)}
            <span className="mx-2 h-4 w-px bg-white/10" />
            {INDS.map((x) => <button key={x} data-testid={`ind-${x.replace(" ", "")}`} aria-pressed={inds.includes(x)} onClick={() => toggle(x)} className="sx-chip rounded-full px-3 py-1 text-xs">{x}</button>)}
          </div>
          <StateView q={m} testid="chart" rows={6}>
            <Suspense fallback={<div className="h-[360px] animate-pulse rounded-xl bg-white/[0.03]" />}>
              <div data-testid="plotly-chart">
                <Plot height={360} data={traces(pts, mode, inds)} layout={{
                  xaxis: { rangeslider: { visible: false }, type: "category", nticks: 6 },
                  yaxis2: { overlaying: "y", side: "right", showgrid: false, title: { text: "Vol %", font: { size: 10 } } },
                  yaxis3: { overlaying: "y", side: "right", showticklabels: false, showgrid: false, range: [0, Math.max(...pts.map((p) => p.volume), 1) * 4] },
                }} />
              </div>
            </Suspense>
          </StateView>
          <p className="mt-2 text-xs text-zinc-400">Yahoo Finance via yfinance · provider delays may apply{prefs.timestamps && m.data ? ` · as of ${new Date(m.data.as_of).toLocaleTimeString()}` : ""}.</p>
        </Panel>
        <Panel testid="city-panel" className="lg:col-span-4" kicker="3D market skyline" title={hp ? `${hp.date} · ${fmt(hp.close)}` : "Hover a candle"} bodyClass="p-3">
          <SceneCanvas className="h-[300px] sm:h-[380px]" camera={{ position: [0, 1.5, 6.5], fov: 45 }} testid="market-city-canvas">
            <MarketCity points={pts} active={hover} onHover={setHover} />
          </SceneCanvas>
          <p className="px-2 pb-1 text-xs text-zinc-400">Last 40 bars: green up, red down, cyan floor = volume.</p>
        </Panel>
        <Panel testid="news-panel" className="lg:col-span-12" kicker="Related news & announcements" title="Provider headlines">
          <StateView q={m} testid="news">
            <ul className="grid gap-3 md:grid-cols-2">
              {(m.data?.news ?? []).map((n) => (
                <li key={n.id} className="rounded-xl border border-white/[0.06] p-3">
                  <p className="text-sm text-white">{n.title}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-zinc-400"><span className={TAG[n.tag]}>{n.tag}</span><span>{n.source}</span><span>{n.date}</span><SourceLink href={n.url} testid={`news-link-${n.id}`}>Open</SourceLink></p>
                </li>
              ))}
            </ul>
          </StateView>
        </Panel>
      </div>
    </div>
  );
}
