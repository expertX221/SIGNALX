import { useEffect, useRef, useState } from "react";
import { Play, Pause, Square, Mic } from "lucide-react";
import { apiGet } from "@/lib/api";
import { Badge, PageHead, Panel } from "@/components/app/kit";

const TOPICS = [
  ["briefing", "Daily briefing"],
  ["debate", "Debate summary"],
  ["market", "Market snapshot"],
];

async function buildText(topic, symbol, length) {
  if (topic === "briefing") return (await apiGet(`/briefing?length=${length}`)).summary;
  if (topic === "debate") {
    const d = await apiGet(`/debate/${symbol}`);
    const j = d.agents?.find((a) => a.id === "judge");
    const sc = (d.scenarios ?? []).map((s) => `${s.label} ${s.probability} percent`).join(", ");
    return `Research debate summary for ${d.name}. ${j?.summary ?? ""} Scenario weights: ${sc}. This is research only, not advice.`;
  }
  const o = await apiGet("/overview");
  const ix = (o.indices ?? []).map((i) => `${i.name} ${i.change_pct >= 0 ? "up" : "down"} ${Math.abs(i.change_pct)} percent`).join(". ");
  return `Live market snapshot. ${ix}. Prices may be delayed by the provider.`;
}

export default function Voice({ symbol }) {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const [topic, setTopic] = useState("briefing");
  const [length, setLength] = useState("medium");
  const [text, setText] = useState("");
  const [state, setState] = useState("idle");
  const [rate, setRate] = useState(1);
  const [err, setErr] = useState(null);
  const utter = useRef(null);

  useEffect(() => () => { if (supported) window.speechSynthesis.cancel(); }, [supported]);

  const play = async () => {
    if (state === "paused") { window.speechSynthesis.resume(); setState("speaking"); return; }
    setErr(null); setState("loading");
    try {
      const t = await buildText(topic, symbol, length);
      setText(t);
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t);
      u.rate = rate;
      u.onend = () => setState("idle");
      u.onerror = () => setState("idle");
      utter.current = u;
      window.speechSynthesis.speak(u);
      setState("speaking");
    } catch (e) { setErr(e.message); setState("idle"); }
  };
  const pause = () => { window.speechSynthesis.pause(); setState("paused"); };
  const stop = () => { window.speechSynthesis.cancel(); setState("idle"); };

  return (
    <div>
      <PageHead kicker="Voice copilot" title="Listen to a concise summary" badges={<Badge mode="live" testid="voice-mode" />}>
        Pick a topic and press play. Uses your browser's built-in voice; nothing is recorded.
      </PageHead>
      <div className="grid gap-5 lg:grid-cols-12">
        <Panel testid="voice-controls" className="lg:col-span-5" kicker="Controls" title="Summary player">
          {!supported && <p role="alert" className="mb-4 rounded-xl border border-amber-300/30 bg-amber-300/[0.06] p-3 text-sm text-amber-100">Your browser doesn't support speech. You can still read the transcript.</p>}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Topic">
            {TOPICS.map(([id, label]) => (
              <button key={id} data-testid={`voice-topic-${id}`} aria-pressed={topic === id} onClick={() => setTopic(id)} className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${topic === id ? "border-violet-400/50 bg-violet-500/15 text-white" : "border-white/10 text-zinc-300"}`}>{label}{id === "debate" ? ` · ${symbol}` : ""}</button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Summary length">
            <span className="text-xs text-zinc-400">Length</span>
            {["short", "medium", "long"].map((l) => <button key={l} data-testid={`voice-length-${l}`} aria-pressed={length === l} onClick={() => setLength(l)} className="sx-chip rounded-full px-3 py-1 text-xs capitalize">{l}</button>)}
          </div>
          <label className="mt-5 block text-sm text-zinc-300">Speed <span className="font-mono text-white">{rate.toFixed(1)}×</span>
            <input data-testid="voice-rate" type="range" min="0.7" max="1.5" step="0.1" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="mt-2 w-full accent-violet-400" />
          </label>
          <div className="mt-6 flex items-center gap-3">
            {state === "speaking" ? (
              <button data-testid="voice-pause" onClick={pause} className="sx-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"><Pause className="h-4 w-4" />Pause</button>
            ) : (
              <button data-testid="voice-play" disabled={state === "loading"} onClick={play} className="sx-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold disabled:opacity-50"><Play className="h-4 w-4" />{state === "paused" ? "Resume" : state === "loading" ? "Preparing…" : "Play summary"}</button>
            )}
            <button data-testid="voice-stop" onClick={stop} disabled={state === "idle"} className="sx-btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm disabled:opacity-40"><Square className="h-4 w-4" />Stop</button>
            <div className={`ml-auto flex h-8 items-end gap-1 ${state === "speaking" ? "sx-eq-on" : ""}`} aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => <span key={i} className="sx-eq w-1 rounded-full bg-violet-300" style={{ animationDelay: `${i * 0.12}s` }} />)}
            </div>
          </div>
          {err && <p role="alert" data-testid="voice-error" className="mt-4 text-sm text-rose-300">{err}</p>}
        </Panel>
        <Panel testid="voice-transcript" className="lg:col-span-7" kicker="Transcript" title={state === "speaking" ? "Speaking…" : "Last summary"}>
          {text ? <p className="text-base leading-relaxed text-zinc-100">{text}</p> : <p className="flex items-center gap-2 text-sm text-zinc-400"><Mic className="h-4 w-4" />Press play to generate a summary.</p>}
        </Panel>
      </div>
    </div>
  );
}
