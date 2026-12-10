import { useState } from "react";
import { SceneCanvas } from "@/components/three/SceneCanvas";
import NoiseOrbs from "@/components/three/NoiseOrbs";
import DataGlobe from "@/components/three/DataGlobe";
import { CLAIMS, FRAGMENTS, PALETTE, SOURCES } from "@/data/content";
import { Reveal, Section, SectionHead, TiltCard } from "./ui";

const COLORS = ["#FB7185", "#FBBF24", "#A78BFA", "#22D3EE"];

export function ProblemSection() {
  const [active, setActive] = useState(0);
  return (
    <Section id="problem">
      <SectionHead part="01" kicker="The problem" title={<>Upside here. Risk there. <span className="text-gradient">Evidence nowhere.</span></>} accent="var(--ro)">
        Investors often have to piece together market data, news and risk information from separate sources. That makes it difficult to assess both the potential upside and the risks behind an investment decision.
      </SectionHead>
      <Reveal className="mt-12">
        <SceneCanvas className="h-[360px] sm:h-[380px] lg:h-[420px]" camera={{ position: [0, 0, 7], fov: 50 }} testid="fragments-canvas">
          <NoiseOrbs active={active} onSelect={setActive} />
        </SceneCanvas>
      </Reveal>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {FRAGMENTS.map((f, i) => (
          <Reveal key={f.t} delay={i * 0.07}>
            <TiltCard testid={`fragment-card-${i}`} accent={COLORS[i]} active={active === i} onEnter={() => setActive(i)} onClick={() => setActive(i)} className="h-full cursor-pointer p-6">
              <span className="font-mono text-xs" style={{ color: COLORS[i] }}>SOURCE_0{i + 1}</span>
              <h3 className="font-display mt-3 text-xl font-bold text-white">{f.t}</h3>
              <p className="mt-2 text-sm text-zinc-300">{f.d}</p>
            </TiltCard>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-20">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0c0e14] p-8 sm:p-14 scan">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl" />
          <div className="absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
          <p className="relative font-mono text-xs uppercase tracking-[0.3em] text-emerald-300">The answer</p>
          <h3 data-testid="solution-title" className="relative font-display mt-5 text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.02] text-white max-w-4xl">
            SIGNALX puts it all <span className="text-gradient">in one place.</span>
          </h3>
          <p className="relative mt-6 max-w-3xl text-base md:text-lg text-zinc-300">
            A financial research assistant that brings market context and cited evidence together, compares bullish and bearish analyses, flags potential threats, reviews a user’s portfolio exposure and lets users explore hypothetical investment scenarios.
          </p>
        </div>
      </Reveal>
    </Section>
  );
}

export function ContextSection() {
  const [active, setActive] = useState(0);
  return (
    <Section id="context">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <SectionHead part="02" kicker="Market context + cited evidence" title={<>Every claim, <span className="text-gradient">traced to its source.</span></>} accent="var(--cy)">
            SIGNALX pulls the context around a company together and links each claim to where it came from. Tap a citation to light up its source.
          </SectionHead>
          <div data-testid="claims-panel" className="mt-10 rounded-2xl border border-white/10 bg-black/40 p-5 sm:p-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-zinc-400">Sample brief · illustration</p>
            <ul className="mt-4 flex flex-col gap-3">
              {CLAIMS.map((c, i) => (
                <li key={i} className="flex items-start justify-between gap-4 text-sm sm:text-base text-zinc-200">
                  <span>{c.text}</span>
                  <button data-testid={`citation-${i}`} onClick={() => setActive(c.src)} onPointerEnter={() => setActive(c.src)} className="shrink-0 rounded-md border px-2 py-0.5 font-mono text-xs transition-colors" style={{ borderColor: PALETTE[c.src], color: active === c.src ? "#06070A" : PALETTE[c.src], background: active === c.src ? PALETTE[c.src] : "transparent" }}>
                    [{c.src + 1}]
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {SOURCES.map((s, i) => (
              <TiltCard key={s.n} testid={`source-card-${i}`} accent={PALETTE[i]} active={active === i} onEnter={() => setActive(i)} onClick={() => setActive(i)} className="cursor-pointer p-4">
                <p className="font-mono text-xs" style={{ color: PALETTE[i] }}>[{i + 1}]</p>
                <h3 className="mt-1 font-display text-base font-bold text-white">{s.n}</h3>
                <p className="mt-1 text-xs sm:text-sm text-zinc-300">{s.d}</p>
              </TiltCard>
            ))}
          </div>
        </div>
        <Reveal className="lg:sticky lg:top-24">
          <SceneCanvas className="h-[380px] sm:h-[480px] lg:h-[600px]" camera={{ position: [0, 0.5, 8.5], fov: 45 }} testid="evidence-globe-canvas">
            <DataGlobe active={active} onSelect={setActive} />
          </SceneCanvas>
        </Reveal>
      </div>
    </Section>
  );
}
