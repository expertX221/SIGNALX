import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Download, ArrowUp } from "lucide-react";
import { SceneCanvas } from "@/components/three/SceneCanvas";
import TimelineScene from "@/components/three/TimelineScene";
import GuardCage from "@/components/three/GuardCage";
import VortexScene from "@/components/three/VortexScene";
import { FAQS, GUARDRAILS, PALETTE, STEPS, ZIP_URL } from "@/data/content";
import { scrollToId } from "@/lib/pointer";
import { Logo, Reveal, Section, SectionHead, TiltCard } from "./ui";

export function HowSection() {
  const [active, setActive] = useState(0);
  return (
    <Section id="how">
      <SectionHead part="07" kicker="How it works" title={<>Six steps, <span className="italic text-zinc-400">one brief.</span></>} accent="var(--cy)">
        Tap a step or a node on the helix to follow a research brief from raw data to scenario.
      </SectionHead>
      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        <Reveal className="order-1 lg:order-2 lg:sticky lg:top-24 lg:self-start">
          <SceneCanvas className="h-[340px] sm:h-[440px] lg:h-[560px]" camera={{ position: [0, 0.6, 7.5], fov: 45 }} testid="how-canvas">
            <TimelineScene count={STEPS.length} active={active} onSelect={setActive} />
          </SceneCanvas>
        </Reveal>
        <div className="order-2 lg:order-1 flex flex-col gap-3">
          {STEPS.map((m, i) => (
            <Reveal key={m.t} delay={i * 0.05}>
              <TiltCard testid={`step-${i}`} accent={PALETTE[i % 6]} active={active === i} onEnter={() => setActive(i)} onClick={() => setActive(i)} className="cursor-pointer p-5 sm:p-6">
                <div className="flex gap-5">
                  <span className="font-display text-3xl font-extrabold" style={{ color: PALETTE[i % 6] }}>{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white">{m.t}</h3>
                    <p className="mt-1 text-sm sm:text-base text-zinc-300">{m.d}</p>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}

export function GuardrailSection() {
  return (
    <Section id="guardrails">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div>
          <SectionHead part="08" kicker="Guardrails" title={<>Research and simulation. <span className="text-gradient">Nothing more.</span></>}>
            SIGNALX does not provide personalised investment advice or place trades. Touch the core to charge it.
          </SectionHead>
          <SceneCanvas className="mt-6 h-[320px] sm:h-[400px]" camera={{ position: [0, 0, 8.5], fov: 45 }} testid="guard-canvas">
            <GuardCage count={GUARDRAILS.length} />
          </SceneCanvas>
        </div>
        <ol className="flex flex-col">
          {GUARDRAILS.map((r, i) => (
            <Reveal key={r} delay={0.04 * i}>
              <li data-testid={`guardrail-${i}`} className="group flex gap-5 border-b border-white/10 py-5 transition-colors duration-300 hover:bg-white/[0.02]">
                <span className="font-mono text-xs pt-1.5 transition-transform duration-300 group-hover:translate-x-1" style={{ color: PALETTE[i % 6] }}>{String(i + 1).padStart(2, "0")}</span>
                <p className="text-base sm:text-lg text-zinc-100">{r}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </Section>
  );
}

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <Section id="faq">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHead part="09" kicker="FAQ" title={<>Questions, <span className="text-gradient">answered.</span></>} />
        <div className="flex flex-col">
          {FAQS.map(([q, a], i) => (
            <div key={q} className="border-b border-white/10">
              <button data-testid={`faq-toggle-${i}`} onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-6 py-5 text-left">
                <span className={`text-base sm:text-lg transition-colors ${open === i ? "text-white" : "text-zinc-300"}`}>{q}</span>
                <motion.span animate={{ rotate: open === i ? 45 : 0 }} className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15">
                  <Plus className="h-4 w-4 text-emerald-300" />
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div data-testid={`faq-answer-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35 }} className="overflow-hidden">
                    <p className="pb-5 pr-12 text-sm sm:text-base text-zinc-300">{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

export function Cta() {
  return (
    <section id="join" data-testid="section-cta" className="relative overflow-hidden min-h-[90svh] flex items-center">
      <SceneCanvas className="absolute inset-0" camera={{ position: [0, 0, 9], fov: 50 }} testid="vortex-canvas">
        <VortexScene />
      </SceneCanvas>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,7,10,0.2),rgba(6,7,10,0.85)_70%)]" />
      <div className="pointer-events-none relative z-10 mx-auto max-w-5xl px-5 text-center">
        <Reveal>
          <h2 data-testid="cta-title" className="font-display text-5xl sm:text-7xl lg:text-8xl font-extrabold leading-[0.95] tracking-tight text-white">
            All the signal.<br /><span className="text-gradient">In one place.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-base md:text-lg text-zinc-300">Market context, cited evidence, both sides of the argument, threat flags, exposure and scenarios, together in SIGNALX.</p>
          <div className="pointer-events-auto mt-10 flex flex-wrap justify-center gap-3">
            <button data-testid="cta-back-top" onClick={() => scrollToId("top")} className="inline-flex items-center gap-2 rounded-full btn-signal px-7 py-4 text-base font-semibold"><ArrowUp className="h-5 w-5" /> Back to the top</button>
            <a data-testid="cta-download-zip" href={ZIP_URL} download className="inline-flex items-center gap-2 rounded-full btn-ghost px-7 py-4 text-base text-white"><Download className="h-5 w-5" /> Download site ZIP</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer data-testid="site-footer" className="border-t border-white/10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 sm:px-8 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Logo className="h-7 w-7" />
          <span className="font-display font-extrabold tracking-[0.08em] text-white">SIGNAL<span className="text-emerald-300">X</span></span>
        </div>
        <p className="font-mono text-xs text-zinc-400 max-w-xl">For research and simulation only. SIGNALX does not provide personalised investment advice or place trades. Figures on this page are sample data.</p>
      </div>
    </footer>
  );
}
