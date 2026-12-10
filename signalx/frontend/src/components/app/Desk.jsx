import { lazy, Suspense, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Canvas } from "@react-three/fiber";
import { useSettings } from "@/lib/settings";
import { useApi } from "@/lib/api";
import DeskShell, { TABS, MORE } from "./DeskShell";
import Starfield from "@/components/three/Starfield";
const LOADERS = {
  overview: () => import("@/components/tabs/Overview"),
  market: () => import("@/components/tabs/Market"),
  debate: () => import("@/components/tabs/Debate"),
  evidence: () => import("@/components/tabs/Evidence"),
  portfolio: () => import("@/components/tabs/Portfolio"),
  simulator: () => import("@/components/tabs/Simulator"),
  voice: () => import("@/components/tabs/Voice"),
  briefing: () => import("@/components/tabs/Briefing"),
  chat: () => import("@/components/tabs/Chat"),
  research: () => import("@/components/tabs/AIResearch"),
};
const VIEWS = Object.fromEntries(Object.entries(LOADERS).map(([id, load]) => [id, lazy(load)]));
const IDS = [...TABS, ...MORE].map(([id]) => id);
const FALLBACK = [{ symbol: "RELIANCE.NS", name: "Reliance Industries", currency: "INR" }];
export const tabFromHash = () => { const t = window.location.hash.split("/")[1]; return IDS.includes(t) ? t : "overview"; };

function Space() {
  const { three, reduced } = useSettings();
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute -bottom-[60vmax] -right-[30vmax] h-[90vmax] w-[90vmax] rounded-full bg-[radial-gradient(circle,#06070A_62%,rgba(52,245,166,0.12)_69%,transparent_71%)]" />
      <div className="absolute inset-0 grid-bg opacity-40" />
      {three && <Canvas camera={{ position: [0, 0, 1], fov: 60 }} dpr={[1, 1.5]} frameloop={reduced ? "demand" : "always"} gl={{ alpha: true }}><Starfield /></Canvas>}
    </div>
  );
}

export default function Desk() {
  const [tab, setTab] = useState(tabFromHash);
  const [symbol, setSymbol] = useState("RELIANCE.NS");
  const [region, setRegion] = useState(null);
  const [focus, setFocus] = useState(null);
  const sym = useApi("/symbols");
  const symbols = Array.isArray(sym.data?.results) && sym.data.results.length ? sym.data.results : FALLBACK;
  useEffect(() => {
    const prefetch = () => {
      ["overview", "market", "debate"].forEach((id) => LOADERS[id]());
    };
    let idleId;
    let timerId;
    if ("requestIdleCallback" in window) idleId = window.requestIdleCallback(prefetch, { timeout: 1800 });
    else timerId = window.setTimeout(prefetch, 900);
    const on = () => setTab(tabFromHash());
    window.addEventListener("hashchange", on);
    return () => {
      window.removeEventListener("hashchange", on);
      if (idleId) window.cancelIdleCallback(idleId);
      if (timerId) window.clearTimeout(timerId);
    };
  }, []);
  const go = (id) => { window.location.hash = `desk/${id}`; window.scrollTo({ top: 0 }); };
  const View = VIEWS[tab];
  const props = { symbol, setSymbol, region, setRegion, symbols, go, focus, setFocus, openEvidence: (id) => { setFocus(id); go("evidence"); } };

  return (
    <div data-testid="desk" className="relative min-h-screen bg-[#06070A] text-zinc-100">
      <Space />
      <div className="relative z-10">
        <DeskShell tab={tab} onTab={go} symbols={symbols} onSymbol={setSymbol} onExit={() => { window.location.hash = ""; }} />
        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-10">
          <Suspense fallback={<div className="min-h-[45vh] animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 text-sm text-zinc-400" role="status">Loading this research view…</div>}>
            <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}><View {...props} /></motion.div>
          </Suspense>
        </main>
        <footer className="mx-auto max-w-[1440px] px-4 pb-10 sm:px-6">
          <p data-testid="disclaimer" className="border-t border-white/[0.07] pt-5 text-xs text-zinc-400">SIGNALX outputs are for research and simulation only. No personalised investment advice; no trades are placed. Market prices are fetched from Yahoo Finance and may be delayed; simulation scenarios are illustrative.</p>
        </footer>
      </div>
    </div>
  );
}
