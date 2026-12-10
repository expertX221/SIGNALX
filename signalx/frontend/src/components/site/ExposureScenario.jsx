import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { SceneCanvas } from "@/components/three/SceneCanvas";
import ScoreBars from "@/components/three/ScoreBars";
import ScenarioScene from "@/components/three/ScenarioScene";
import { PALETTE, PORTFOLIO, SAMPLE_VALUE, SECTOR_LIMIT } from "@/data/content";
import { Reveal, Section, SectionHead } from "./ui";

const inr = (v) => `₹${Math.round(v).toLocaleString("en-IN")}`;

export function ExposureSection() {
  const [active, setActive] = useState(0);
  const items = PORTFOLIO.map(([n, w]) => [n, w]);
  const over = PORTFOLIO.filter(([, w]) => w > SECTOR_LIMIT);
  return (
    <Section id="portfolio">
      <SectionHead part="05" kicker="Portfolio exposure" title={<>See where your money <span className="text-gradient">actually sits.</span></>} accent="var(--vi)">
        SIGNALX reviews how a portfolio is spread across sectors and points out concentration. Sample portfolio shown; hover a bar or a row.
      </SectionHead>
      <div className="mt-14 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <Reveal>
          <SceneCanvas className="h-[340px] sm:h-[440px] lg:h-[520px]" camera={{ position: [0, 1, 8], fov: 45 }} testid="exposure-canvas">
            <ScoreBars items={items} active={active} onSelect={setActive} />
          </SceneCanvas>
        </Reveal>
        <div className="flex flex-col gap-2">
          {PORTFOLIO.map(([label, w], i) => (
            <div key={label} data-testid={`exposure-row-${i}`} onPointerEnter={() => setActive(i)} onClick={() => setActive(i)} className={`cursor-pointer rounded-xl border px-5 py-4 transition-colors duration-300 ${active === i ? "border-white/25 bg-white/[0.05]" : "border-white/5"}`}>
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm sm:text-base text-white">{label}{w > SECTOR_LIMIT && <span className="ml-2 font-mono text-[11px] text-amber-300">over limit</span>}</span>
                <span className="font-display text-2xl font-bold" style={{ color: PALETTE[i] }}>{w}%</span>
              </div>
              <div className="relative mt-3 h-1 rounded-full bg-white/5">
                <motion.div className="h-full rounded-full" style={{ background: PALETTE[i] }} initial={{ width: 0 }} whileInView={{ width: `${(w / 40) * 100}%` }} viewport={{ once: true }} transition={{ duration: 1.2, delay: i * 0.08 }} />
                <span className="absolute -top-1 h-3 w-px bg-amber-300" style={{ left: `${(SECTOR_LIMIT / 40) * 100}%` }} />
              </div>
            </div>
          ))}
          {over.length > 0 && (
            <div data-testid="exposure-warning" className="mt-3 flex gap-3 rounded-2xl border border-amber-300/30 bg-amber-300/[0.06] p-4 text-sm text-zinc-200">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-300" />
              <span>{over.map(([n]) => n).join(", ")} is above the sample {SECTOR_LIMIT}% sector limit. SIGNALX highlights concentration; it does not tell you what to change.</span>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}

const SLIDERS = [
  { k: "m", label: "Market move", min: -20, max: 20, step: 1, unit: "%" },
  { k: "r", label: "Interest rate change", min: -100, max: 100, step: 25, unit: " bps" },
  { k: "o", label: "Oil price change", min: -30, max: 30, step: 5, unit: "%" },
];
const PRESETS = [
  ["Market sell-off", { m: -12, r: 0, o: 0 }],
  ["Rate hike", { m: -3, r: 50, o: 0 }],
  ["Oil spike", { m: -2, r: 0, o: 25 }],
  ["Broad rally", { m: 10, r: -25, o: -5 }],
];

export function ScenarioSection() {
  const [s, setS] = useState({ m: 0, r: 0, o: 0 });
  const rows = useMemo(() => PORTFOLIO.map(([n, w, b]) => {
    const pct = b.m * s.m + (b.r * s.r) / 5 + (b.o * s.o) / 5;
    return { n, w, pct, val: (SAMPLE_VALUE * w) / 100 * (pct / 100) };
  }), [s]);
  const totalVal = rows.reduce((a, r) => a + r.val, 0);
  const totalPct = (totalVal / SAMPLE_VALUE) * 100;
  const tone = totalPct > 0.05 ? "text-emerald-300" : totalPct < -0.05 ? "text-rose-300" : "text-cyan-300";

  return (
    <Section id="scenarios">
      <SectionHead part="06" kicker="Scenario explorer" title={<>What if the market <span className="text-gradient">moves tomorrow?</span></>} accent="var(--am)">
        Explore hypothetical scenarios against a sample ₹10,00,000 portfolio. The surface rises or falls with the result. Simulation only; the sensitivities are illustrative.
      </SectionHead>
      <div className="mt-12 grid gap-10 lg:grid-cols-[1.15fr_1fr]">
        <div className="relative">
          <SceneCanvas className="h-[320px] sm:h-[420px] lg:h-[520px]" camera={{ position: [0, 1.2, 8], fov: 45 }} testid="scenario-canvas">
            <ScenarioScene impact={totalPct} />
          </SceneCanvas>
          <div data-testid="scenario-result" className="glass absolute left-3 top-3 rounded-2xl px-5 py-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-zinc-400">Hypothetical change</p>
            <p className={`font-display mt-1 text-3xl sm:text-4xl font-bold tabular-nums ${tone}`}>{totalPct >= 0 ? "+" : ""}{totalPct.toFixed(2)}%</p>
            <p className={`font-mono text-sm ${tone}`}>{totalVal >= 0 ? "+" : "−"}{inr(Math.abs(totalVal))}</p>
          </div>
        </div>
        <div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map(([n, v]) => (
              <button key={n} data-testid={`preset-${n.toLowerCase().replace(/\s/g, "-")}`} onClick={() => setS(v)} className="rounded-full btn-ghost px-4 py-2 text-sm text-white">{n}</button>
            ))}
            <button data-testid="scenario-reset" onClick={() => setS({ m: 0, r: 0, o: 0 })} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-zinc-400 hover:text-white"><RotateCcw className="h-4 w-4" />Reset</button>
          </div>
          <div className="mt-6 flex flex-col gap-5">
            {SLIDERS.map((sl) => (
              <label key={sl.k} className="block">
                <div className="flex justify-between text-sm"><span className="text-white">{sl.label}</span><span className="font-mono text-amber-300">{s[sl.k] > 0 ? "+" : ""}{s[sl.k]}{sl.unit}</span></div>
                <input data-testid={`slider-${sl.k}`} type="range" min={sl.min} max={sl.max} step={sl.step} value={s[sl.k]} onChange={(e) => setS((p) => ({ ...p, [sl.k]: Number(e.target.value) }))} className="mt-2 w-full accent-emerald-300" />
              </label>
            ))}
          </div>
          <div className="mt-6 flex flex-col divide-y divide-white/10 rounded-2xl border border-white/10">
            {rows.map((r, i) => (
              <div key={r.n} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <span className="flex items-center gap-2 text-zinc-200"><span className="h-2 w-2 rounded-full" style={{ background: PALETTE[i] }} />{r.n}</span>
                <span className={`font-mono ${r.pct > 0.05 ? "text-emerald-300" : r.pct < -0.05 ? "text-rose-300" : "text-zinc-400"}`}>{r.pct >= 0 ? "+" : ""}{r.pct.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
