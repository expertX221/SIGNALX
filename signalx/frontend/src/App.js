import { useEffect, useState } from "react";
import Lenis from "lenis";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import { SettingsProvider } from "@/lib/settings";
import Desk from "@/components/app/Desk";
import Cursor from "@/components/app/Cursor";
import "lenis/dist/lenis.css";
import "@/styles/site.css";
import Nav from "@/components/site/Nav";
import Hero from "@/components/site/Hero";
import Marquee from "@/components/site/Marquee";
import { ProblemSection, ContextSection } from "@/components/site/ProblemContext";
import { DebateSection, ThreatSection } from "@/components/site/DebateThreats";
import { ExposureSection, ScenarioSection } from "@/components/site/ExposureScenario";
import { HowSection, GuardrailSection, Faq, Cta, Footer } from "@/components/site/HowGuardFaq";

const isDesk = () => window.location.hash.startsWith("#desk");

export default function App() {
  const [desk, setDesk] = useState(isDesk);
  useEffect(() => {
    const on = () => { setDesk(isDesk()); };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return (
    <SettingsProvider>
      <MotionConfig reducedMotion="user">
        {desk ? <Desk /> : <Landing />}
        <Cursor />
        <Toaster theme="dark" position="bottom-right" />
      </MotionConfig>
    </SettingsProvider>
  );
}

function Landing() {
  useEffect(() => {
    window.scrollTo(0, 0);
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
