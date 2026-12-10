import { Suspense, lazy, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { SceneCanvas } from "@/components/three/SceneCanvas";
import ScenarioPaths from "@/components/three/ScenarioPaths";
import { money, useSettings } from "@/lib/settings";
import { Badge, PageHead, Panel, Stat } from "@/components/app/kit";

const Plot = lazy(() => import("@/components/app/Plot"));
const INIT = { start: 100000, contrib: 5000, freq: "Monthly", years: 10, rates: { conservative: 5, base: 8, optimistic: 12, custom: 10 }, custom: false };
const SC = [["conservative", "Conservative", "#FB7185", "bear"], ["base", "Base", "#22D3EE", "base"], ["optimistic", "Optimistic", "#34F5A6", "bull"], ["custom", "Custom", "#A78BFA", "custom"]];
const PER = { Monthly: 12, Quarterly: 4, Yearly: 1 };

function simulate(a) {
  const n = PER[a.freq];
  const yrs = Math.max(1, Math.min(40, Math.round(a.years || 1)));
  const out = {};
  SC.filter(([id]) => id !== "custom" || a.custom).forEach(([id]) => {
    const r = (a.rates[id] || 0) / 100 / n;
    let v = Math.max(0, a.start || 0);
    const ys = [v];
    for (let y = 1; y <= yrs; y++) { for (let k = 0; k < n; k++) v = v * (1 + r) + (a.contrib || 0); ys.push(v); }
    out[id] = ys;
  });
  const contributed = Array.from({ length: yrs + 1 }, (_, y) => (a.start || 0) + (a.contrib || 0) * n * y);
  return { out, contributed, yrs };
}

const Num = ({ label, value, onChange, step = 1, testid }) => (
  <label className="block text-sm text-zinc-300">{label}<input data-testid={testid} type="number" step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="sx-input mt-1 w-full rounded-lg px-3 py-2" /></label>
);

export default function Simulator() {
  const { prefs } = useSettings();
  const [a, setA] = useState(INIT);
  const [res, setRes] = useState(() => simulate(INIT));
  const set = (k, v) => setA((p) => ({ ...p, [k]: v }));
  const setRate = (k, v) => setA((p) => ({ ...p, rates: { ...p.rates, [k]: v } }));
  const years = Array.from({ length: res.yrs + 1 }, (_, i) => i);
  const total = res.contributed[res.contributed.length - 1];
  const active = SC.filter(([id]) => res.out[id]);
  const paths = active.slice(0, 3).map(([id, label, , key]) => ({ id: key, label, probability: a.rates[id], change: total ? ((res.out[id].at(-1) - total) / total) * 100 : 0 }));

  return (
    <div>
      <PageHead kicker="Strategy simulator" title="Model a hypothetical plan" badges={<Badge mode="simulated" testid="simulator-mode">Simulated</Badge>}>Edit the assumptions and run the simulation. Results are hypothetical, not a forecast or advice.</PageHead>
      <div className="grid gap-5 lg:grid-cols-12">
        <Panel testid="assumptions-panel" className="lg:col-span-4" kicker="Assumptions" title="Inputs">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2"><Num label="Starting amount (₹)" value={a.start} step={1000} onChange={(v) => set("start", v)} testid="sim-start" /></div>
            <Num label="Recurring contribution (₹)" value={a.contrib} step={500} onChange={(v) => set("contrib", v)} testid="sim-contrib" />
            <label className="block text-sm text-zinc-300">Frequency<select data-testid="sim-freq" value={a.freq} onChange={(e) => set("freq", e.target.value)} className="sx-input mt-1 w-full rounded-lg px-3 py-2">{Object.keys(PER).map((f) => <option key={f}>{f}</option>)}</select></label>
            <div className="col-span-2"><Num label="Time horizon (years)" value={a.years} onChange={(v) => set("years", v)} testid="sim-years" /></div>
          </div>
          <p className="mt-5 font-mono text-[11px] uppercase tracking-widest text-zinc-400">Annual return assumptions</p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {SC.filter(([id]) => id !== "custom").map(([id, l, c]) => <div key={id}><Num label={<span style={{ color: c }}>{l} %</span>} value={a.rates[id]} step={0.5} onChange={(v) => setRate(id, v)} testid={`sim-rate-${id}`} /></div>)}
            <label className="col-span-2 flex items-center gap-2 text-sm text-zinc-300"><input data-testid="sim-custom-toggle" type="checkbox" checked={a.custom} onChange={(e) => set("custom", e.target.checked)} className="accent-violet-400" />Add a custom scenario</label>
            {a.custom && <Num label={<span className="text-violet-300">Custom %</span>} value={a.rates.custom} step={0.5} onChange={(v) => setRate("custom", v)} testid="sim-rate-custom" />}
          </div>
          <div className="mt-5 flex gap-2">
            <button data-testid="run-simulation" onClick={() => setRes(simulate(a))} className="sx-btn inline-flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold"><Play className="h-4 w-4" />Run simulation</button>
            <button data-testid="reset-assumptions" onClick={() => { setA(INIT); setRes(simulate(INIT)); }} className="sx-btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm"><RotateCcw className="h-4 w-4" />Reset</button>
          </div>
        </Panel>
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-8">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4" data-testid="sim-results">
            <Stat label="Total contributions" value={money(total, prefs.currency)} testid="sim-contributed" />
            {active.map(([id, l, c]) => <Stat key={id} label={`${l} · ${a.rates[id]}%`} value={<span style={{ color: c }}>{money(res.out[id].at(-1), prefs.currency)}</span>} sub={<span className="text-zinc-400">Gain {money(res.out[id].at(-1) - total, prefs.currency)}</span>} testid={`sim-end-${id}`} />)}
          </div>
          <Panel testid="sim-chart-panel" kicker="Hypothetical portfolio value" title={`${res.yrs} years`}>
            <Suspense fallback={<div className="h-[320px]" />}>
              <Plot height={320} data={[...active.map(([id, l, c]) => ({ type: "scatter", mode: "lines", name: l, x: years, y: res.out[id].map(Math.round), line: { color: c, width: 2.5 } })), { type: "scatter", mode: "lines", name: "Contributions", x: years, y: res.contributed, line: { color: "#a1a1aa", dash: "dash", width: 1.5 } }]} layout={{ xaxis: { title: { text: "Year" } }, yaxis: { tickprefix: "₹" } }} />
            </Suspense>
          </Panel>
          <Panel testid="paths-panel" kicker="Scenario paths" title="Branches from today · labels show the assumed return" bodyClass="p-3">
            <SceneCanvas className="h-[240px] sm:h-[300px]" camera={{ position: [0, 0.8, 7], fov: 45 }} testid="scenario-paths-canvas"><ScenarioPaths scenarios={paths} /></SceneCanvas>
          </Panel>
        </div>
      </div>
    </div>
  );
}
