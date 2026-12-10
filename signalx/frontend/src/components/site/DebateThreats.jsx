import { useState } from "react";
import { motion } from "framer-motion";
import { Zap, Check } from "lucide-react";
import { SceneCanvas } from "@/components/three/SceneCanvas";
import BullBearScene from "@/components/three/BullBearScene";
import ShockScene from "@/components/three/ShockScene";
import { BEAR, BULL, THREATS } from "@/data/content";
import { Reveal, Section, SectionHead, TiltCard } from "./ui";

function ArgList({ items, on, toggle, color, side, label, active, onPick }) {
  return (
    <TiltCard testid={`${side}-panel`} accent={color} active={active} onEnter={onPick} className="p-5 sm:p-6">
      <p className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color }}>{label}</p>
      <ul className="mt-4 flex flex-col gap-2">
        {items.map((a, i) => (
          <li key={a.t}>
            <button data-testid={`${side}-arg-${i}`} onClick={() => toggle(i)} className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors duration-300 ${on[i] ? "border-white/15 bg-white/[0.04]" : "border-white/5 opacity-50"}`}>
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border" style={{ borderColor: color, background: on[i] ? color : "transparent" }}>
                {on[i] && <Check className="h-3.5 w-3.5 text-black" />}
              </span>
              <span>
                <span className="block text-sm text-white">{a.t}</span>
                <span className="font-mono text-[11px] text-zinc-400">cited · {a.src}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </TiltCard>
  );
}

export function DebateSection() {
  const [bull, setBull] = useState(BULL.map(() => true));
  const [bear, setBear] = useState(BEAR.map(() => true));
  const [neutral, setNeutral] = useState([true, true, true]);
  const [threat, setThreat] = useState([true, true, true]);
  const [side, setSide] = useState("bull");
  const wb = BULL.reduce((s, a, i) => s + (bull[i] ? a.w : 0), 0);
  const wr = BEAR.reduce((s, a, i) => s + (bear[i] ? a.w : 0), 0);
  const total = wb + wr || 1;
  const balance = (wb - wr) / total;
  const flip = (setter) => (i) => setter((arr) => arr.map((v, k) => (k === i ? !v : v)));
  return (
    <Section id="debate">
      <SectionHead part="03" kicker="Bull vs bear" title={<>Both sides of the trade, <span className="italic text-zinc-400">weighed in the open.</span></>} accent="var(--em)">
        SIGNALX compares a bullish and a bearish analysis side by side. Switch arguments on or off and watch the balance tilt. Sample arguments for illustration.
      </SectionHead>
      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.2fr_1fr] lg:items-center">
        <Reveal className="order-2 lg:order-1 space-y-6">
          <ArgList items={BULL} on={bull} toggle={flip(setBull)} color="#FB7185" side="bull" label="Bullish case · Bull" active={side === "bull"} onPick={() => setSide("bull")} />
          <ArgList
            items={[
              { t: "Price vs SMA 20 & SMA 50 trend alignment", src: "Market data · OHLCV" },
              { t: "Annualized realized volatility regime", src: "Quantitative · 20D" },
              { t: "Relative volume vs 30-day baseline", src: "Market data · volume" },
            ]}
            on={neutral}
            toggle={flip(setNeutral)}
            color="#FBBF24"
            side="neutral"
            label="Neutral · Quantitative"
            active={side === "neutral"}
            onPick={() => setSide("neutral")}
          />
        </Reveal>
        <div className="order-1 lg:order-2">
          <SceneCanvas className="h-[320px] sm:h-[420px] lg:h-[460px]" camera={{ position: [0, 0.5, 7.5], fov: 45 }} testid="bullbear-canvas">
            <BullBearScene balance={balance} side={side} onSelect={setSide} />
          </SceneCanvas>
          <div data-testid="balance-readout" className="mx-auto mt-2 max-w-sm">
            <div className="flex justify-between font-mono text-xs"><span className="text-emerald-300">Bull {Math.round((wb / total) * 100)}%</span><span className="text-rose-300">Bear {Math.round((wr / total) * 100)}%</span></div>
            <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-white/5">
              <motion.div className="h-full bg-emerald-300" animate={{ width: `${(wb / total) * 100}%` }} transition={{ duration: 0.6 }} />
              <motion.div className="h-full bg-rose-400" animate={{ width: `${(wr / total) * 100}%` }} transition={{ duration: 0.6 }} />
            </div>
            <p className="mt-2 text-center font-mono text-[11px] text-zinc-400">Weight of cited evidence · not a recommendation</p>
          </div>
        </div>
        <Reveal className="order-3 space-y-6">
          <ArgList items={BEAR} on={bear} toggle={flip(setBear)} color="#34F5A6" side="bear" label="Bearish case · Bear" active={side === "bear"} onPick={() => setSide("bear")} />
          <ArgList
            items={[
              { t: "Headline reliability & source verification", src: "Audit · news feed" },
              { t: "Tail-risk volatility & drawdown screen", src: "Risk · threshold" },
              { t: "Missing data or unverified catalyst flags", src: "Forensic · check" },
            ]}
            on={threat}
            toggle={flip(setThreat)}
            color="#A78BFA"
            side="threat"
            label="Threat detector · Audit"
            active={side === "threat"}
            onPick={() => setSide("threat")}
          />
        </Reveal>
      </div>
    </Section>
  );
}

export function ThreatSection() {
  const [shock, setShock] = useState({ ...THREATS[0], n: 0 });
  const fire = (s) => setShock((p) => ({ ...s, n: p.n + 1 }));
  return (
    <Section id="threats">
      <SectionHead part="04" kicker="Threat flags" title={<>Noise tries to get in. <span style={{ color: "var(--ro)" }}>It gets flagged.</span></>} accent="var(--ro)">
        SIGNALX flags potential threats before they reach the analysis. Trigger one to see how it is handled.
      </SectionHead>
      <div className="mt-14 grid gap-10 lg:grid-cols-2 lg:items-center">
        <Reveal>
          <SceneCanvas className="h-[360px] sm:h-[460px] lg:h-[540px]" camera={{ position: [0, 0, 8], fov: 45 }} testid="threat-canvas">
            <ShockScene shock={shock} />
          </SceneCanvas>
        </Reveal>
        <div>
          <div className="flex flex-col gap-3">
            {THREATS.map((s) => (
              <TiltCard key={s.id} testid={`threat-trigger-${s.id}`} accent={s.color} active={shock.id === s.id} onClick={() => fire(s)} className="cursor-pointer p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.2em]" style={{ color: s.color }}>{s.t}</p>
                    <h3 className="font-display mt-1 text-xl font-bold text-white">{s.ex}</h3>
                    <p className="mt-1 text-sm text-zinc-300">{s.q}</p>
                  </div>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/15"><Zap className="h-5 w-5" style={{ color: s.color }} /></span>
                </div>
              </TiltCard>
            ))}
          </div>
          <div data-testid="threat-log" className="mt-5 rounded-2xl border border-white/10 bg-black/50 p-5 font-mono text-xs sm:text-sm scan">
            <p className="text-zinc-400">// signalx · threat handling · illustration</p>
            {shock.log.map((l, i) => (
              <motion.p key={`${shock.n}-${i}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.35 }} className="mt-2 text-zinc-200">
                <span style={{ color: shock.color }}>›</span> {l}
              </motion.p>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
