import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Activity, ArrowRight, LineChart, Stethoscope, FlaskConical, AlertTriangle } from "lucide-react";
import { SceneCanvas } from "@/components/three/SceneCanvas";
import MarketGlobe, { REGION_COLORS } from "@/components/three/MarketGlobe";
import { TiltCard } from "@/components/site/ui";
import { apiSend, clientId, useApi, fmt } from "@/lib/api";
import { money, useSettings } from "@/lib/settings";
import { Badge, Delta, PageHead, Panel, Spark, StateView, modeOf } from "@/components/app/kit";
import { loadHoldings } from "./Portfolio";

export default function Overview({ region, setRegion, setSymbol, go }) {
  const { prefs } = useSettings();
  const markets = useApi("/markets");
  const ov = useApi(`/overview?client_id=${clientId()}${region ? `&region=${encodeURIComponent(region)}` : ""}`);
  const [pf, setPf] = useState(null);
  useEffect(() => {
    const { rows, cash } = loadHoldings();
    if (rows.length) apiSend("/portfolio/analyze", "POST", { holdings: rows, cash }).then(setPf).catch(() => setPf({ error: true }));
  }, []);
  const watch = Array.isArray(ov.data?.watchlist) ? ov.data.watchlist : [];
  const mk = ov.data?.market;
  const actions = [["Analyze a symbol", LineChart, "market"], ["Review portfolio", Stethoscope, "portfolio"], ["Run a simulation", FlaskConical, "simulator"]];

  return (
    <div>
      <PageHead kicker="Overview" title="Research desk" badges={<Badge mode={modeOf(ov)} testid="overview-mode" />}>Market status, watchlist, research, portfolio snapshot and quick actions.</PageHead>
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        {actions.map(([l, I, t]) => (
          <TiltCard key={t} testid={`quick-${t}`} onClick={() => go(t)} accent="#34F5A6" className="cursor-pointer p-4">
            <div className="flex items-center justify-between"><span className="flex items-center gap-3 text-white"><I className="h-5 w-5 text-emerald-300" />{l}</span><ArrowRight className="h-4 w-4 text-zinc-400" /></div>
          </TiltCard>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-12">
        <Panel testid="globe-panel" className="lg:col-span-7" kicker="Market status" title={mk ? `${mk.exchange} · ${mk.state}` : "Markets"} actions={
          <div className="flex flex-wrap gap-1.5">{["All", ...(markets.data?.regions ?? [])].map((r) => <button key={r} data-testid={`region-${r.toLowerCase().replace(/\W/g, "")}`} aria-pressed={(r === "All" && !region) || r === region} onClick={() => setRegion(r === "All" ? null : r)} className="sx-chip rounded-full px-2.5 py-1 text-xs">{r}</button>)}</div>
        }>
          <div className="grid gap-4 md:grid-cols-[1.3fr_1fr]">
            <SceneCanvas className="h-[280px] sm:h-[340px]" camera={{ position: [0, 0, 6.2], fov: 45 }} testid="market-globe-canvas">
              <MarketGlobe markets={markets.data?.markets ?? []} region={region} onRegion={setRegion} />
            </SceneCanvas>
            <div className="flex flex-col gap-3">
              <div data-testid="market-status" className="rounded-xl border border-white/[0.07] p-3 text-sm">
                <p className="flex items-center gap-2 text-white"><Activity className={`h-4 w-4 ${mk?.state === "Open" ? "text-emerald-300" : "text-amber-300"}`} />{mk?.state ?? "…"} · {mk?.local_time}</p>
                {prefs.timestamps && <p className="mt-1 text-xs text-zinc-400">Last data update: {mk ? new Date(mk.last_update).toLocaleTimeString() : "—"} · Yahoo Finance</p>}
              </div>
              {(ov.data?.indices ?? []).map((ix) => <div key={ix.name} className="flex justify-between rounded-xl border border-white/[0.06] px-3 py-2 text-sm"><span className="text-zinc-300">{ix.name}</span><span className="font-mono text-white">{fmt(ix.value, 1)} <Delta v={ix.change_pct} /></span></div>)}
              <p className="flex flex-wrap gap-2 text-[11px] text-zinc-400">{Object.entries(REGION_COLORS).map(([r, c]) => <span key={r}><span className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: c }} />{r}</span>)}</p>
            </div>
          </div>
        </Panel>
        <Panel testid="portfolio-snapshot" className="lg:col-span-5" kicker="Portfolio snapshot" title={pf?.total_value ? money(pf.total_value, prefs.currency) : "Your portfolio"} actions={<button onClick={() => go("portfolio")} className="sx-btn-ghost rounded-full px-3 py-1 text-xs">Open</button>}>
          {!pf && <p className="text-sm text-zinc-400">Loading or no holdings yet. Add some in Portfolio.</p>}
          {pf?.error && <p role="alert" className="text-sm text-rose-300">Couldn't load the portfolio snapshot.</p>}
          {pf?.positions && (
            <>
              <div className="flex gap-6 text-sm"><span className="text-zinc-400">P&L <span className="ml-1 font-mono text-white">{money(pf.total_pnl, prefs.currency)}</span></span><span className="text-zinc-400">Est. 1Y <Delta v={pf.est_return_1y_pct} /></span></div>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-widest text-zinc-400">Top risk flags</p>
              <ul className="mt-2 flex flex-col gap-2">{pf.flags.filter((f) => f.type !== "largest").slice(0, 3).map((f) => <li key={f.title} className="flex gap-2 text-sm text-zinc-200"><AlertTriangle className={`h-4 w-4 shrink-0 ${f.level === "high" ? "text-rose-300" : "text-amber-300"}`} />{f.title}</li>)}</ul>
            </>
          )}
        </Panel>
        <Panel testid="watchlist-panel" className="lg:col-span-8" kicker="Watchlist" title={`${watch.length} symbols${region ? ` · ${region}` : ""}`}>
          <StateView q={ov} testid="watchlist" isEmpty={() => !watch.length} empty="No symbols in this region.">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {watch.map((w, i) => (
                <motion.div key={w.symbol} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <TiltCard testid={`watch-${w.symbol}`} accent={w.change_pct >= 0 ? "#34F5A6" : "#FB7185"} onClick={() => { setSymbol(w.symbol); go("market"); }} className="cursor-pointer p-4">
                    <div className="flex items-start justify-between gap-2"><div><p className="font-mono text-sm text-white">{w.symbol}</p><p className="text-xs text-zinc-400">{w.name}</p></div><Spark data={w.spark} /></div>
                    <div className="mt-3 flex items-baseline justify-between"><span className="font-display text-lg font-bold tabular-nums text-white">{fmt(w.price)} <span className="text-xs font-normal text-zinc-400">{w.currency}</span></span><Delta v={w.change_pct} /></div>
                  </TiltCard>
                </motion.div>
              ))}
            </div>
          </StateView>
        </Panel>
        <Panel testid="research-panel" className="lg:col-span-4" kicker="Recent research" title="Reports">
          <StateView q={ov} testid="research">
            <ul className="flex flex-col gap-2">
              {(ov.data?.research ?? []).map((r, i) => (
                <li key={i}><button data-testid={`research-${i}`} onClick={() => { setSymbol(r.symbol); go("debate"); }} className="group w-full rounded-xl border border-white/[0.06] p-3 text-left hover:border-emerald-300/40">
                  <p className="text-sm text-white">{r.title}</p>
                  <p className="mt-1 flex justify-between text-xs text-zinc-400"><span>{r.saved ? "Saved · " : ""}{r.verdict} · {new Date(r.time).toLocaleString([], { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" })}</span><ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></p>
                </button></li>
              ))}
            </ul>
          </StateView>
        </Panel>
      </div>
    </div>
  );
}
