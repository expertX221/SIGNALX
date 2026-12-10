import { useEffect, useRef, useState } from "react";
import { motion, useSpring } from "framer-motion";
import { ArrowDown, ShieldAlert, Scale, Quote } from "lucide-react";
import { SceneCanvas } from "@/components/three/SceneCanvas";
import HeroScene from "@/components/three/HeroScene";
import { scrollToId } from "@/lib/pointer";

const LINES = [["See the", "signal."], ["Weigh the", "risk."]];
const EASE = [0.22, 1, 0.36, 1];

function HeroCursor({ host }) {
  const x = useSpring(-100, { stiffness: 300, damping: 30 });
  const y = useSpring(-100, { stiffness: 300, damping: 30 });
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = host.current;
    const move = (e) => { const r = el.getBoundingClientRect(); x.set(e.clientX - r.left); y.set(e.clientY - r.top); };
    const enter = () => setOn(true);
    const leave = () => setOn(false);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave); };
  }, [host, x, y]);
  return (
    <motion.div className="hero-cursor pointer-events-none absolute z-20 -ml-6 -mt-6 h-12 w-12 rounded-full border border-emerald-300/70 mix-blend-screen" style={{ x, y, opacity: on ? 1 : 0 }}>
      <div className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-300" />
    </motion.div>
  );
}

function BriefCard() {
  const rows = [
    [Quote, "Claims cited", "every one", "text-cyan-300"],
    [Scale, "Bull vs bear", "side by side", "text-emerald-300"],
    [ShieldAlert, "Threats", "flagged, kept out", "text-rose-300"],
  ];
  return (
    <div data-testid="hero-brief-card" className="glass rounded-2xl p-5 w-full sm:w-80">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-emerald-300">One research brief</p>
      <div className="mt-3 flex flex-col divide-y divide-white/10">
        {rows.map(([Icon, k, v, c]) => (
          <div key={k} className="flex items-center justify-between gap-4 py-2.5">
            <span className="inline-flex items-center gap-2 text-sm text-white"><Icon className={`h-4 w-4 ${c}`} />{k}</span>
            <span className="font-mono text-xs text-zinc-300">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Hero() {
  const host = useRef(null);
  return (
    <section ref={host} id="top" data-testid="hero-section" className="relative min-h-[100svh] overflow-hidden">
      <SceneCanvas className="absolute inset-0" camera={{ position: [0, 0.4, 7], fov: 50 }} testid="hero-canvas">
        <HeroScene />
      </SceneCanvas>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_80%,rgba(6,7,10,0.85),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#06070A] to-transparent" />
      <HeroCursor host={host} />
      <div className="pointer-events-none relative z-10 mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-5 sm:px-8 pb-14 pt-28">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }} className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em]">
          <span className="rounded-full border border-emerald-300/40 bg-emerald-300/10 px-3 py-1 text-emerald-200">SIGNALX</span>
          <span className="rounded-full border border-white/15 px-3 py-1 text-zinc-300">Financial research assistant</span>
        </motion.div>
        <h1 data-testid="hero-title" className="font-display mt-6 text-[2.75rem] leading-[0.95] sm:text-7xl lg:text-[7.4rem] font-extrabold tracking-tight text-white">
          {LINES.map((line, li) => (
            <span key={li} className="block">
              {line.map((seg, si) => (
                <span key={si} className="block sm:inline-block overflow-hidden align-bottom pb-[0.06em] sm:mr-[0.22em]">
                  <motion.span
                    className={`inline-block ${si === 1 ? (li === 0 ? "text-gradient" : "italic text-rose-300") : ""}`}
                    initial={{ y: "110%" }}
                    animate={{ y: "0%" }}
                    transition={{ duration: 1.1, ease: EASE, delay: 0.25 + (li * 2 + si) * 0.12 }}
                  >
                    {seg}
                  </motion.span>
                </span>
              ))}
            </span>
          ))}
        </h1>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.9, ease: EASE }} className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <p className="max-w-xl text-base md:text-lg text-zinc-300 leading-relaxed">
              <span className="text-white font-semibold">SIGNALX</span> brings market context and cited evidence together, compares bullish and bearish analyses, flags potential threats, reviews your portfolio exposure and lets you explore hypothetical scenarios, all in one place.
            </p>
            <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
              <button data-testid="hero-explore" onClick={() => scrollToId("problem")} className="inline-flex items-center gap-2 rounded-full btn-signal px-6 py-3.5 text-sm font-semibold">
                Explore SIGNALX <ArrowDown className="h-4 w-4" />
              </button>
              <button data-testid="hero-open-desk" onClick={() => { window.location.hash = "desk/overview"; }} className="rounded-full btn-ghost px-6 py-3.5 text-sm text-white">Open research desk</button>
            </div>
            <p className="mt-5 font-mono text-[11px] text-zinc-400">Research & simulation only · no personalised advice · no trades</p>
          </div>
          <div className="pointer-events-auto lg:justify-self-end"><BriefCard /></div>
        </motion.div>
      </div>
    </section>
  );
}
