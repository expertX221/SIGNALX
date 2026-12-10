import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldAlert, Play, RefreshCw, Save } from "lucide-react";
import { toast } from "sonner";
import { SceneCanvas } from "@/components/three/SceneCanvas";
import AgentArena, { AGENT_COLORS } from "@/components/three/AgentArena";
import { SCEN_COLORS } from "@/components/three/ScenarioPaths";
import { apiSend, clientId, useApi } from "@/lib/api";
import { Badge, PageHead, Panel, StateView, SymbolSelect, modeOf } from "@/components/app/kit";

const HZ = [["1w", "1 week"], ["1m", "1 month"], ["3m", "3 months"]];

export default function Debate({ symbol, setSymbol, symbols, openEvidence }) {
  const [horizon, setHorizon] = useState("1m");
  const [run, setRun] = useState(0);
  const [active, setActive] = useState("judge");
  const d = useApi(`/debate/${symbol}?horizon=${horizon}&run=${run}`);
  const agents = Array.isArray(d.data?.agents) ? d.data.agents : [];
  const agent = agents.find((a) => a.id === active);
  const judge = agents.find((a) => a.id === "judge");
  const save = async () => {
    const sc = d.data?.scenarios ?? [];
    const top = [...sc].sort((a, b) => b.probability - a.probability)[0];
    try {
      await apiSend("/reports", "POST", { client_id: clientId(), symbol, horizon, title: `${d.data.name}: ${d.data.horizon_label} debate`, verdict: `${top?.label ?? "Balanced"} ${top?.probability ?? ""}%`, summary: judge?.summary ?? "" });
      toast.success("Report saved to Recent research");
    } catch (e) { toast.error(e.message); }
  };
  const Ev = ({ id }) => <button data-testid={`evidence-chip-${id}`} onClick={() => openEvidence(id)} className="rounded-md border border-cyan-300/40 px-1.5 py-0.5 font-mono text-[11px] text-cyan-200 hover:bg-cyan-400/10">{id.toUpperCase()}</button>;

  return (
    <div>
      <PageHead kicker="Agent debate" title={d.data?.name ? `${d.data.name} debate` : "Agent debate"} badges={<><SymbolSelect symbols={symbols} value={symbol} onChange={setSymbol} /><Badge mode={modeOf(d)} testid="debate-mode" /></>}>
        Five agents argue the case. Pick a research horizon, run the analysis and select an agent to read its view.
      </PageHead>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="text-xs text-zinc-400">Horizon</span>
        {HZ.map(([k, l]) => <button key={k} data-testid={`horizon-${k}`} aria-pressed={horizon === k} onClick={() => setHorizon(k)} className="sx-chip rounded-full px-3 py-1 text-xs">{l}</button>)}
        <span className="ml-auto flex flex-wrap gap-2">
          <button data-testid="run-analysis" onClick={() => setRun((r) => r + 1)} disabled={d.loading} className="sx-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold disabled:opacity-60"><Play className="h-4 w-4" />{d.loading ? "Agents debating…" : "Run analysis"}</button>
          <button data-testid="refresh-analysis" onClick={d.reload} className="sx-btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm"><RefreshCw className="h-4 w-4" />Refresh</button>
          <button data-testid="save-report" onClick={save} disabled={!d.data} className="sx-btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm disabled:opacity-50"><Save className="h-4 w-4" />Save report</button>
        </span>
      </div>
      <div className="grid gap-5 lg:grid-cols-12">
        <Panel testid="arena-panel" className="lg:col-span-7" kicker="Debate arena" title={d.data ? `Generated ${new Date(d.data.generated_at).toLocaleTimeString()}` : "Agents"} bodyClass="p-3 sm:p-5">
          <SceneCanvas className="h-[320px] sm:h-[400px]" camera={{ position: [0, 2.2, 7], fov: 45 }} testid="agent-arena-canvas">
            <AgentArena agents={agents} active={active} onSelect={setActive} />
          </SceneCanvas>
          <div className="mt-3 flex flex-wrap gap-2">{agents.map((a) => <button key={a.id} data-testid={`agent-btn-${a.id}`} aria-pressed={active === a.id} onClick={() => setActive(a.id)} className="sx-chip rounded-full px-3 py-1 text-xs" style={active === a.id ? { borderColor: AGENT_COLORS[a.id] } : undefined}>{a.name}</button>)}</div>
        </Panel>
        <Panel testid="agent-detail-panel" className="lg:col-span-5" kicker={agent?.role || "Agent"} title={agent?.name || "Select an agent"}>
          <StateView q={d} testid="agent" rows={4}>
            {agent && (
              <motion.div key={`${agent.id}-${d.data?.generated_at}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <p className="text-sm sm:text-base text-zinc-100">{agent.summary}</p>
                <div className="mt-4 flex justify-between text-xs text-zinc-400"><span>Confidence</span><span className="font-mono text-white">{Math.round(agent.confidence * 100)}%</span></div>
                <div className="mt-1.5 h-1.5 rounded-full bg-white/5"><motion.div className="h-full rounded-full" style={{ background: AGENT_COLORS[agent.id] }} initial={{ width: 0 }} animate={{ width: `${agent.confidence * 100}%` }} /></div>
                <p className="mt-4 font-mono text-[11px] uppercase tracking-widest text-zinc-400">Key assumptions</p>
                <ul className="mt-1.5 list-disc pl-5 text-sm text-zinc-200">{agent.assumptions.map((x) => <li key={x}>{x}</li>)}</ul>
                <ul className="mt-4 flex flex-col gap-2">{agent.points.map((p, i) => <li key={i} className="rounded-xl border border-white/[0.06] p-3 text-sm text-zinc-200">{p.text}<div className="mt-2 flex items-center gap-1.5 text-xs text-zinc-400">Evidence: {p.evidence.map((e) => <Ev key={e} id={e} />)}</div></li>)}</ul>
              </motion.div>
            )}
          </StateView>
        </Panel>
        <Panel testid="threats-panel" className="lg:col-span-4" kicker="Threat detector" title="Flags">
          <StateView q={d} testid="threats">
            <ul className="flex flex-col gap-3">{(d.data?.threats ?? []).map((t) => <li key={t.title} className={`rounded-xl border p-3 text-sm ${t.level === "high" ? "border-rose-400/30 bg-rose-500/[0.06]" : "border-amber-300/30 bg-amber-300/[0.05]"}`}><p className="flex items-center gap-2 text-white"><ShieldAlert className="h-4 w-4 text-rose-300" />{t.title}</p><p className="mt-1 text-zinc-300">{t.detail}</p></li>)}</ul>
          </StateView>
        </Panel>
        <Panel testid="judge-panel" className="lg:col-span-4" kicker="Judge synthesis" title={d.data?.horizon_label || "Verdict"}>
          <StateView q={d} testid="judge"><p className="text-sm sm:text-base text-zinc-100">{judge?.summary}</p><p className="mt-3 text-xs text-zinc-400">Confidence {judge ? Math.round(judge.confidence * 100) : "—"}% · research only, not advice.</p></StateView>
        </Panel>
        <Panel testid="weights-panel" className="lg:col-span-4" kicker="Scenario weights" title="Model scenario weights">
          <StateView q={d} testid="weights">
            <ul className="flex flex-col gap-4">{(d.data?.scenarios ?? []).map((s) => <li key={s.id}><div className="flex justify-between text-sm"><span className="text-white">{s.label}</span><span className="font-mono" style={{ color: SCEN_COLORS[s.id] }}>{s.probability}%</span></div><div className="mt-1.5 h-1.5 rounded-full bg-white/5"><motion.div className="h-full rounded-full" style={{ background: SCEN_COLORS[s.id] }} initial={{ width: 0 }} animate={{ width: `${s.probability}%` }} /></div><p className="mt-1 text-xs text-zinc-400">Assumes: {s.assumption}</p></li>)}</ul>
          </StateView>
        </Panel>
      </div>
    </div>
  );
}
