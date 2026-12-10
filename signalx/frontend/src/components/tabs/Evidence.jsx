import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { SceneCanvas } from "@/components/three/SceneCanvas";
import EvidenceConstellation from "@/components/three/EvidenceConstellation";
import { useApi } from "@/lib/api";
import { Badge, PageHead, Panel, SourceLink, StateView, SymbolSelect, modeOf } from "@/components/app/kit";

const CATS = ["All", "Market data", "News", "Filings"];
const quality = (r) => (r >= 0.8 ? "high" : r >= 0.55 ? "medium" : "low");

export default function Evidence({ symbol, setSymbol, symbols, focus, setFocus }) {
  const e = useApi(`/evidence/${symbol}`);
  const [cat, setCat] = useState("All");
  const [sort, setSort] = useState("Relevance");
  const [q, setQ] = useState("");
  const items = Array.isArray(e.data?.items) ? e.data.items : [];
  const claims = Array.isArray(e.data?.claims) ? e.data.claims : [];
  const claim = claims.find((c) => c.id === focus) || claims.find((c) => c.links.some((l) => l.id === focus));
  const stance = (id) => claim?.links.find((l) => l.id === id)?.stance;
  const shown = useMemo(() => items
    .filter((i) => cat === "All" || i.category === cat)
    .filter((i) => !q || `${i.headline} ${i.excerpt} ${i.source}`.toLowerCase().includes(q.toLowerCase()))
    .filter((i) => !claim || stance(i.id))
    .sort((a, b) => (sort === "Newest" ? b.date.localeCompare(a.date) : b.relevance - a.relevance)), [items, cat, q, sort, claim]); // eslint-disable-line react-hooks/exhaustive-deps
  const cClaims = claims.map((c) => ({ id: c.id, sources: c.links.map((l) => l.id) }));
  const cSources = items.map((i) => ({ id: i.id, quality: quality(i.relevance) }));

  return (
    <div>
      <PageHead kicker="Evidence explorer" title="Claims and their sources" badges={<><SymbolSelect symbols={symbols} value={symbol} onChange={setSymbol} testid="evidence-symbol-select" /><Badge mode={modeOf(e)} testid="evidence-mode" /></>}>
        Select a claim to see the evidence that supports or challenges it. Filter, sort and search the cards below.
      </PageHead>
      <div className="grid gap-5 lg:grid-cols-12">
        <Panel testid="claims-panel" className="lg:col-span-5" kicker="Claims" title={claim ? "Showing linked evidence" : "Select a claim"} actions={claim && <button data-testid="clear-claim" onClick={() => setFocus(null)} className="sx-btn-ghost rounded-full px-3 py-1 text-xs">Show all</button>}>
          <StateView q={e} testid="claims">
            <ul className="flex flex-col gap-2">{claims.map((c, i) => <li key={c.id}><button data-testid={`claim-${c.id}`} aria-pressed={claim?.id === c.id} onClick={() => setFocus(c.id)} className={`w-full rounded-xl border p-3 text-left text-sm transition-colors ${claim?.id === c.id ? "border-emerald-300/50 bg-emerald-300/10" : "border-white/[0.06] hover:border-white/20"}`}><span className="font-mono text-xs text-violet-300">C{i + 1}</span> <span className="text-white">{c.text}</span><span className="mt-1 block text-xs text-zinc-400">{c.agent} · {c.links.length} sources</span></button></li>)}</ul>
          </StateView>
        </Panel>
        <Panel testid="constellation-panel" className="lg:col-span-7" kicker="Evidence constellation" title="Claims ◆ linked to sources ●" bodyClass="p-3">
          <SceneCanvas className="h-[300px] sm:h-[360px]" camera={{ position: [0, 0, 6.5], fov: 50 }} testid="constellation-canvas">
            <EvidenceConstellation claims={cClaims} sources={cSources} active={focus} onSelect={setFocus} />
          </SceneCanvas>
        </Panel>
        <Panel testid="evidence-panel" className="lg:col-span-12" kicker="Evidence" title={`${shown.length} of ${items.length} items`} actions={
          <div className="flex flex-wrap items-center gap-1.5">
            {CATS.map((c) => <button key={c} data-testid={`filter-${c.replace(" ", "")}`} aria-pressed={cat === c} onClick={() => setCat(c)} className="sx-chip rounded-full px-3 py-1 text-xs">{c}</button>)}
            <label className="sr-only" htmlFor="ev-sort">Sort</label>
            <select id="ev-sort" data-testid="evidence-sort" value={sort} onChange={(x) => setSort(x.target.value)} className="sx-input rounded-full px-3 py-1 text-xs"><option>Relevance</option><option>Newest</option></select>
            <span className="relative"><Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" /><input aria-label="Search evidence" data-testid="evidence-search" value={q} onChange={(x) => setQ(x.target.value)} placeholder="Search evidence" className="sx-input w-40 rounded-full py-1 pl-8 pr-3 text-xs" /></span>
          </div>
        }>
          <StateView q={e} testid="evidence" isEmpty={() => !shown.length} empty="No evidence matches these filters.">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {shown.map((i) => {
                const st = stance(i.id);
                return (
                  <motion.article layout key={i.id} data-testid={`evidence-card-${i.id}`} onClick={() => setFocus(i.id)} className={`cursor-pointer rounded-xl border p-4 transition-colors ${focus === i.id ? "border-cyan-300/50 bg-cyan-400/[0.05]" : "border-white/[0.07] hover:border-white/20"}`}>
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-mono uppercase tracking-wider text-zinc-400">{i.category}</span>
                      {st && <span data-testid={`stance-${i.id}`} className={`rounded-full px-2 py-0.5 font-medium ${st === "supports" ? "bg-emerald-300/15 text-emerald-200" : "bg-rose-400/15 text-rose-200"}`}>{st === "supports" ? "Supports" : "Challenges"} claim</span>}
                      <span className="ml-auto font-mono text-zinc-400">rel {Math.round(i.relevance * 100)}</span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-white">{i.headline}</h3>
                    <p className="mt-1 text-sm text-zinc-300">{i.excerpt}</p>
                    <p className="mt-3 flex flex-wrap items-center gap-x-3 text-xs text-zinc-400"><span>{i.source}</span><span>{i.date}</span><span onClick={(x) => x.stopPropagation()}><SourceLink href={i.url} testid={`evidence-link-${i.id}`}>Open source</SourceLink></span></p>
                  </motion.article>
                );
              })}
            </div>
          </StateView>
        </Panel>
      </div>
    </div>
  );
}
