import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "@/styles/site.css";
import Nav from "@/components/site/Nav";
import Hero from "@/components/site/Hero";
import Marquee from "@/components/site/Marquee";
import { ProblemSection, ContextSection } from "@/components/site/ProblemContext";
import { DebateSection, ThreatSection } from "@/components/site/DebateThreats";
import { ExposureSection, ScenarioSection } from "@/components/site/ExposureScenario";
import { HowSection, GuardrailSection, Faq, Cta, Footer } from "@/components/site/HowGuardFaq";

export default function App() {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    window.__lenis = lenis;
    let id;
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); window.__lenis = null; };
  }, []);

  return (
    <div className="grain relative min-h-screen bg-[#06070A]">
      <div className="pointer-events-none fixed inset-0 grid-bg opacity-60" />
      <Nav />
      <main className="relative">
        <Hero />
        <Marquee />
        <ProblemSection />
        <ContextSection />
        <DebateSection />
        <ThreatSection />
        <ExposureSection />
        <ScenarioSection />
        <HowSection />
        <GuardrailSection />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
