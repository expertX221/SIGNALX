import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  CheckCircle2,
  Copy,
  FileText,
  Image as ImageIcon,
  Loader2,
  Mic,
  MicOff,
  Plus,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Activity,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { apiSend, fmt } from "@/lib/api";
import { Badge, Delta, PageHead, Panel, SourceLink, SymbolSelect } from "@/components/app/kit";
import { SceneCanvas } from "@/components/three/SceneCanvas";
import ScenarioPaths, { SCEN_COLORS } from "@/components/three/ScenarioPaths";
import ScoreBars from "@/components/three/ScoreBars";
import BullBearScene from "@/components/three/BullBearScene";

const HORIZONS = [
  ["1w", "1 week"],
  ["1m", "1 month"],
  ["3m", "3 months"],
  ["6m", "6 months"],
];

const EXAMPLES = [
  "What are the strongest upside drivers and downside risks right now?",
  "How does recent volatility compare to the 1-year price trend?",
  "Audit recent headlines for hype, missing context, or red flags.",
  "Where do Bull and Bear disagree most, and what would settle it?",
];

const AGENT_META = {
  bull: { icon: TrendingUp, accent: "#34F5A6", border: "border-emerald-300/30", bg: "bg-emerald-400/10", text: "text-emerald-300" },
  bear: { icon: TrendingDown, accent: "#FB7185", border: "border-rose-400/30", bg: "bg-rose-400/10", text: "text-rose-300" },
  neutral: { icon: Activity, accent: "#22D3EE", border: "border-cyan-300/30", bg: "bg-cyan-400/10", text: "text-cyan-300" },
  threat: { icon: ShieldAlert, accent: "#FBBF24", border: "border-amber-300/30", bg: "bg-amber-400/10", text: "text-amber-300" },
};

const CONF_STYLE = {
  High: "border-emerald-300/40 bg-emerald-400/10 text-emerald-200",
  Medium: "border-cyan-300/40 bg-cyan-400/10 text-cyan-200",
  Low: "border-amber-300/40 bg-amber-300/10 text-amber-200",
};

const BASE_API = process.env.REACT_APP_BACKEND_URL || (typeof window !== "undefined" ? window.location.origin : "");

function VoiceBotOrb({ state }) {
  const speaking = state === "speaking";
  const listening = state === "listening";
  const working = state === "working";
  const active = speaking || listening || working;

  return (
    <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5">
      <div className="relative grid h-8 w-8 place-items-center">
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full"
          style={{
            background: speaking
              ? "radial-gradient(circle, rgba(52,245,166,0.45), rgba(34,211,238,0.12), transparent 72%)"
              : listening
                ? "radial-gradient(circle, rgba(251,113,133,0.45), transparent 72%)"
                : "radial-gradient(circle, rgba(34,211,238,0.22), transparent 72%)",
          }}
          animate={
            speaking
              ? { scale: [1, 1.55, 1.15, 1.65, 1], opacity: [0.7, 1, 0.8, 1, 0.7] }
              : listening
                ? { scale: [1, 1.45, 1], opacity: [0.6, 1, 0.6] }
                : working
                  ? { scale: [1, 1.25, 1], opacity: [0.5, 0.9, 0.5] }
                  : { scale: 1, opacity: 0.45 }
          }
          transition={{ duration: speaking ? 0.9 : 1.4, repeat: active ? Infinity : 0, ease: "easeInOut" }}
        />
        <motion.span
          className={`relative grid h-6 w-6 place-items-center rounded-full border ${
            speaking
              ? "border-emerald-300/70 bg-emerald-400/20 text-emerald-200"
              : listening
                ? "border-rose-400/70 bg-rose-400/20 text-rose-200"
                : "border-cyan-300/40 bg-cyan-400/10 text-cyan-200"
          }`}
          animate={speaking ? { scale: [1, 1.18, 0.95, 1.14, 1] } : { scale: 1 }}
          transition={{ duration: 0.75, repeat: speaking ? Infinity : 0 }}
        >
          <Bot className="h-3.5 w-3.5" />
        </motion.span>
      </div>
      <div className="flex items-end gap-0.5 h-5" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.span
            key={i}
            className={`w-1 rounded-full ${speaking ? "bg-emerald-300" : listening ? "bg-rose-300" : "bg-cyan-300/50"}`}
            animate={
              speaking
                ? { height: ["25%", "95%", "40%", "100%", "30%"] }
                : listening
                  ? { height: ["20%", "80%", "30%"] }
                  : working
                    ? { height: ["25%", "55%", "25%"] }
                    : { height: "25%" }
            }
            transition={{ duration: 0.65, repeat: active ? Infinity : 0, delay: i * 0.1, ease: "easeInOut" }}
          />
        ))}
      </div>
      <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-300">
        {speaking ? "Speaking" : listening ? "Listening" : working ? "Analyzing" : "Voice ready"}
      </span>
    </div>
  );
}

function AgentStatusCard({ agent, working }) {
  const meta = AGENT_META[agent.id] || AGENT_META.neutral;
  const Icon = meta.icon;
  const isDone = !working && (agent.status === "complete" || agent.status === "fallback");
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative overflow-hidden rounded-xl border p-3 transition-colors ${
        working ? `${meta.border} bg-white/[0.03]` : "border-white/[0.08] bg-white/[0.02]"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border ${meta.border} ${meta.bg} ${meta.text}`}>
            <Icon className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-xs font-bold text-white">{agent.name}</p>
            <p className="truncate text-[11px] text-zinc-400">{agent.role}</p>
          </div>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
            working
              ? "border-cyan-300/40 bg-cyan-400/10 text-cyan-200"
              : agent.status === "fallback"
                ? "border-amber-300/40 bg-amber-300/10 text-amber-200"
                : "border-emerald-300/40 bg-emerald-400/10 text-emerald-200"
          }`}
        >
          {working ? <Loader2 className="h-2.5 w-2.5 animate-spin" /> : <CheckCircle2 className="h-2.5 w-2.5" />}
          {working ? "Working" : agent.status === "fallback" ? "Baseline" : "Complete"}
        </span>
      </div>
      {working && (
        <motion.div
          className="mt-2.5 h-0.5 w-full rounded-full bg-white/5 overflow-hidden"
          aria-hidden="true"
        >
          <motion.div
            className="h-full w-1/2 rounded-full"
            style={{ background: meta.accent }}
            animate={{ x: ["-100%", "200%"] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>
      )}
      {isDone && agent.provider && (
        <p className="mt-2 truncate font-mono text-[10px] text-zinc-500">
          {agent.provider} · {Math.round((agent.confidence || 0.5) * 100)}% conf
        </p>
      )}
    </motion.div>
  );
}

const DEFAULT_AGENTS = [
  { id: "bull", name: "Bull", role: "Upside analyst", status: "idle" },
  { id: "bear", name: "Bear", role: "Downside analyst", status: "idle" },
  { id: "neutral", name: "Neutral", role: "Quantitative baseline", status: "idle" },
  { id: "threat", name: "Threat Detector", role: "Risk & evidence audit", status: "idle" },
];

export default function AIResearch({ symbol, setSymbol, symbols }) {
  const [question, setQuestion] = useState("");
  const [horizon, setHorizon] = useState("1m");
  const [customTicker, setCustomTicker] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [thread, setThread] = useState([]);
  const [followUp, setFollowUp] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [voiceState, setVoiceState] = useState("idle");
  const [listening, setListening] = useState(false);
  const [activeBar, setActiveBar] = useState(0);
  const [highlightedEv, setHighlightedEv] = useState(null);

  const fileRef = useRef(null);
  const audioRef = useRef(null);
  const recogRef = useRef(null);
  const evidenceRefs = useRef({});
  const threadBottomRef = useRef(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (recogRef.current) {
        try { recogRef.current.stop(); } catch {}
      }
    };
  }, []);

  useEffect(() => {
    threadBottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [thread, busy]);

  const stopVoice = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setVoiceState("idle");
  };

  const speakText = async (text) => {
    if (!text) return;
    stopVoice();
    setVoiceState("speaking");
    try {
      const res = await fetch(`${BASE_API}/api/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.slice(0, 1800) }),
      });
      if (!res.ok) throw new Error("TTS fallback");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => {
        URL.revokeObjectURL(url);
        setVoiceState("idle");
      };
      audio.onerror = () => {
        URL.revokeObjectURL(url);
        setVoiceState("idle");
      };
      await audio.play();
    } catch {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const u = new SpeechSynthesisUtterance(text.slice(0, 1400));
        u.rate = 1.02;
        u.onend = () => setVoiceState("idle");
        u.onerror = () => setVoiceState("idle");
        window.speechSynthesis.speak(u);
      } else {
        setVoiceState("idle");
      }
    }
  };

  const toggleMic = (target = "main") => {
    const SpeechRec = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRec) {
      toast.error("Voice dictation is not supported in this browser.");
      return;
    }
    if (listening) {
      try { recogRef.current?.stop(); } catch {}
      setListening(false);
      setVoiceState("idle");
      return;
    }
    const rec = new SpeechRec();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    recogRef.current = rec;
    setListening(true);
    setVoiceState("listening");
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || "";
      if (transcript) {
        if (target === "followup") setFollowUp((p) => (p ? `${p} ${transcript}` : transcript));
        else setQuestion((p) => (p ? `${p} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => {
      setListening(false);
      setVoiceState("idle");
    };
    rec.onend = () => {
      setListening(false);
      setVoiceState((prev) => (prev === "listening" ? "idle" : prev));
    };
    rec.start();
  };

  const handleFiles = async (files) => {
    const list = Array.from(files || []).slice(0, 3 - attachments.length);
    for (const file of list) {
      if (file.size > 2_500_000) {
        toast.error(`${file.name} exceeds 2.5 MB limit.`);
        continue;
      }
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = () => {
          const b64 = String(reader.result || "").split(",")[1] || "";
          setAttachments((prev) => [...prev, { name: file.name, mime_type: file.type, data_base64: b64, preview: reader.result }]);
        };
        reader.readAsDataURL(file);
      } else {
        const text = await file.text().catch(() => "");
        setAttachments((prev) => [
          ...prev,
          { name: file.name, mime_type: file.type || "text/plain", text_excerpt: text.slice(0, 5000) },
        ]);
      }
    }
  };

  const runResearch = async (promptText, isFollowUp = false) => {
    const q = promptText.trim();
    if (!q || busy) return;
    stopVoice();
    setBusy(true);
    setVoiceState("working");

    const historyPayload = thread.flatMap((turn) => [
      { role: "user", content: turn.question },
      { role: "assistant", content: turn.answer?.conclusion || "" },
    ]);

    try {
      const data = await apiSend("/research", "POST", {
        question: q,
        symbol,
        horizon,
        history: isFollowUp ? historyPayload : [],
        attachments: attachments.map(({ name, mime_type, data_base64, text_excerpt }) => ({
          name,
          mime_type,
          data_base64,
          text_excerpt,
        })),
      });
      setResult(data);
      setThread((prev) => (isFollowUp ? [...prev, data] : [data]));
      if (isFollowUp) setFollowUp("");
      setAttachments([]);
      if (autoSpeak && data.answer?.speech_summary) {
        speakText(data.answer.speech_summary);
      } else {
        setVoiceState("idle");
      }
    } catch (err) {
      toast.error(err.message);
      setVoiceState("idle");
    } finally {
      setBusy(false);
    }
  };

  const copyAnswer = () => {
    if (!result?.answer) return;
    const a = result.answer;
    const factors = (a.key_factors || []).map((f, i) => `- ${f.text} [${(f.refs || []).join(", ")}]`).join("\n");
    const evs = (result.evidence || []).map((e) => `[${e.num}] ${e.headline} (${e.source}, ${e.date}) — ${e.url}`).join("\n");
    const txt = `SIGNALX AI Research Desk · ${result.symbol} (${result.horizon_label})\n\nConclusion:\n${a.conclusion}\n\nKey factors:\n${factors}\n\nUncertainty:\n${a.uncertainty}\n\nWhat could change this:\n${a.what_could_change}\n\nEvidence:\n${evs}`;
    navigator.clipboard.writeText(txt).then(() => toast.success("Research answer copied to clipboard")).catch(() => toast.error("Could not copy"));
  };

  const resetAnalysis = () => {
    stopVoice();
    setResult(null);
    setThread([]);
    setQuestion("");
    setFollowUp("");
    setAttachments([]);
    setHighlightedEv(null);
  };

  const jumpToEvidence = (num) => {
    setHighlightedEv(num);
    evidenceRefs.current[num]?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => setHighlightedEv((cur) => (cur === num ? null : cur)), 2400);
  };

  const applyCustomTicker = (e) => {
    e.preventDefault();
    const cleaned = customTicker.trim().toUpperCase();
    if (cleaned) {
      setSymbol(cleaned);
      setCustomTicker("");
    }
  };

  const agents = result?.agents || DEFAULT_AGENTS;
  const snap = result?.market_snapshot;
  const sparkData = (snap?.spark || []).map((v, i) => ({ i, price: v }));
  const barItems = result
    ? agents.map((a) => [a.name, Math.round((a.confidence || 0.5) * 100)])
    : [["Bull", 50], ["Bear", 50], ["Neutral", 75], ["Threat", 40]];

  return (
    <div>
      <PageHead
        kicker="Multi-agent research"
        title="AI Research Desk"
        badges={
          <>
            <Badge mode="live" testid="research-live-badge">
              {snap ? `Live · ${snap.as_of}` : "Live Yahoo Finance"}
            </Badge>
            <VoiceBotOrb state={voiceState} />
          </>
        }
      >
        Ask one question. Four specialist agents—Bull, Bear, Neutral, and Threat Detector—analyze live market data and return one clear, evidence-linked answer in text and voice.
      </PageHead>

      {/* Controls & Prompt Area */}
      <Panel
        testid="research-prompt-panel"
        kicker="Ask the desk"
        title="Question & Market Parameters"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="research-autospeak"
              onClick={() => {
                if (autoSpeak) stopVoice();
                setAutoSpeak((v) => !v);
              }}
              className={`sx-chip inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs ${autoSpeak ? "border-emerald-300/40 text-emerald-200" : ""}`}
            >
              {autoSpeak ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              {autoSpeak ? "Voice on" : "Voice muted"}
            </button>
            <button
              type="button"
              data-testid="research-copy"
              onClick={copyAnswer}
              disabled={!result}
              className="sx-btn-ghost inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs disabled:opacity-40"
            >
              <Copy className="h-3.5 w-3.5" />Copy
            </button>
            <button
              type="button"
              data-testid="research-new"
              onClick={resetAnalysis}
              className="sx-btn-ghost inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />New analysis
            </button>
          </div>
        }
      >
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <SymbolSelect symbols={symbols} value={symbol} onChange={setSymbol} testid="research-symbol" />
          <form onSubmit={applyCustomTicker} className="flex items-center gap-1.5">
            <input
              value={customTicker}
              onChange={(e) => setCustomTicker(e.target.value)}
              placeholder="Custom ticker (e.g. TSLA)"
              className="sx-input w-40 rounded-full px-3 py-1 text-xs"
            />
            {customTicker.trim() && (
              <button type="submit" className="sx-chip rounded-full px-2.5 py-1 text-xs text-emerald-200">
                Set
              </button>
            )}
          </form>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Time horizon">
            <span className="text-xs text-zinc-400 mr-1">Horizon</span>
            {HORIZONS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                data-testid={`research-horizon-${id}`}
                aria-pressed={horizon === id}
                onClick={() => setHorizon(id)}
                className="sx-chip rounded-full px-3 py-1 text-xs"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*,.csv,.txt,.json,.md"
          multiple
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />

        {attachments.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {attachments.map((att, idx) => (
              <span key={idx} className="inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-100">
                {att.mime_type.startsWith("image/") ? <ImageIcon className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}
                <span className="max-w-[160px] truncate">{att.name}</span>
                <button type="button" onClick={() => setAttachments((p) => p.filter((_, i) => i !== idx))} aria-label="Remove attachment">
                  <X className="h-3 w-3 text-zinc-300 hover:text-white" />
                </button>
              </span>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runResearch(question, false);
          }}
          className="rounded-2xl border border-white/10 bg-[#080a10] p-3 focus-within:border-emerald-300/50 transition-colors"
        >
          <textarea
            data-testid="research-question-input"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                runResearch(question, false);
              }
            }}
            rows={3}
            maxLength={2000}
            placeholder={`Ask anything about ${symbol} — e.g. upside catalysts, downside risks, volatility, or headline reliability…`}
            className="w-full resize-none bg-transparent text-sm sm:text-base text-white placeholder:text-zinc-500 focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="research-attach-btn"
                onClick={() => fileRef.current?.click()}
                title="Attach chart image or data file"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-zinc-300 transition-colors hover:border-emerald-300/50 hover:text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                data-testid="research-mic-btn"
                onClick={() => toggleMic("main")}
                title="Dictate question"
                className={`grid h-9 w-9 place-items-center rounded-full border transition-colors ${
                  listening ? "border-rose-400/60 bg-rose-500/20 text-rose-200" : "border-white/10 text-zinc-300 hover:border-cyan-300/50 hover:text-white"
                }`}
              >
                {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
              <span className="hidden sm:inline text-xs text-zinc-500">Attach chart/file or speak your prompt</span>
            </div>
            <button
              type="submit"
              data-testid="research-analyze-btn"
              disabled={busy || !question.trim()}
              className="sx-btn inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {busy ? "Analyzing…" : "Analyze"}
            </button>
          </div>
        </form>

        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLES.map((ex, i) => (
            <button
              key={i}
              type="button"
              data-testid={`research-example-${i}`}
              onClick={() => {
                setQuestion(ex);
                runResearch(ex, false);
              }}
              className="rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1 text-left text-xs text-zinc-300 transition-colors hover:border-emerald-300/40 hover:text-white"
            >
              {ex}
            </button>
          ))}
        </div>
      </Panel>

      {/* Supporting 4-Agent Status Strip */}
      <div data-testid="research-agent-strip" className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {agents.map((agent) => (
          <AgentStatusCard key={agent.id} agent={agent} working={busy} />
        ))}
      </div>

      {/* Main Answer & Evidence */}
      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={result.run_id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="mt-5 grid gap-5 lg:grid-cols-12"
          >
            {/* Synthesized Answer */}
            <Panel
              testid="research-answer-panel"
              className="lg:col-span-7"
              kicker={`${result.symbol} · ${result.horizon_label}`}
              title="Synthesized Research Answer"
              actions={
                <div className="flex items-center gap-2">
                  <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase ${CONF_STYLE[result.answer?.confidence?.level] || CONF_STYLE.Medium}`}>
                    Confidence: {result.answer?.confidence?.level || "Medium"}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      voiceState === "speaking" ? stopVoice() : speakText(result.answer?.speech_summary || result.answer?.conclusion)
                    }
                    className="sx-chip inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs"
                  >
                    {voiceState === "speaking" ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    {voiceState === "speaking" ? "Stop" : "Listen"}
                  </button>
                </div>
              }
            >
              <div className="space-y-5">
                <div className="rounded-xl border border-emerald-300/20 bg-emerald-400/[0.04] p-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-emerald-300">Conclusion</p>
                  <p data-testid="research-conclusion" className="mt-1.5 text-sm sm:text-base leading-relaxed text-white">
                    {result.answer?.conclusion}
                  </p>
                </div>

                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan-300">Key Factors</p>
                  <ul className="mt-2.5 space-y-2.5">
                    {(result.answer?.key_factors || []).map((f, idx) => (
                      <li key={idx} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-sm text-zinc-200">
                        <span>{f.text}</span>
                        <span className="ml-2 inline-flex flex-wrap gap-1 align-middle">
                          {(f.refs || []).map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() => jumpToEvidence(num)}
                              className="rounded border border-cyan-300/40 bg-cyan-400/10 px-1.5 py-0.5 font-mono text-[10px] text-cyan-200 hover:bg-cyan-400/20"
                            >
                              [{num}]
                            </button>
                          ))}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-amber-300/20 bg-amber-300/[0.04] p-3.5">
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber-300">Uncertainty</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-200">{result.answer?.uncertainty}</p>
                  </div>
                  <div className="rounded-xl border border-violet-400/20 bg-violet-500/[0.04] p-3.5">
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-300">What Could Change This</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-200">{result.answer?.what_could_change}</p>
                  </div>
                </div>

                {result.answer?.confidence?.reason && (
                  <p className="text-xs text-zinc-400">
                    Assessment basis: {result.answer.confidence.reason} · Provider: {result.answer.provider}
                  </p>
                )}

                {/* Follow-up Thread & Input */}
                <div className="border-t border-white/[0.07] pt-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">Follow-up Conversation</p>
                  {thread.length > 1 && (
                    <div className="mt-2.5 max-h-60 space-y-2.5 overflow-y-auto pr-1">
                      {thread.slice(1).map((turn, i) => (
                        <div key={turn.run_id || i} className="space-y-1.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-sm">
                          <p className="font-medium text-cyan-200">Q: {turn.question}</p>
                          <p className="text-zinc-200 leading-relaxed">{turn.answer?.conclusion}</p>
                        </div>
                      ))}
                      <div ref={threadBottomRef} />
                    </div>
                  )}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      runResearch(followUp, true);
                    }}
                    className="mt-3 flex items-center gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      title="Attach image or file"
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 text-zinc-300 hover:border-emerald-300/50 hover:text-white"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleMic("followup")}
                      title="Speak follow-up"
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border ${
                        listening ? "border-rose-400/60 bg-rose-500/20 text-rose-200" : "border-white/10 text-zinc-300 hover:border-cyan-300/50 hover:text-white"
                      }`}
                    >
                      {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    </button>
                    <input
                      data-testid="research-followup-input"
                      value={followUp}
                      onChange={(e) => setFollowUp(e.target.value)}
                      placeholder={`Ask a follow-up on ${result.symbol}…`}
                      className="sx-input h-10 flex-1 rounded-full px-4 text-sm"
                    />
                    <button
                      type="submit"
                      data-testid="research-followup-send"
                      disabled={busy || !followUp.trim()}
                      className="sx-btn inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />Ask
                    </button>
                  </form>
                </div>
              </div>
            </Panel>

            {/* Right Column: Numbered Evidence + Live Data & 3D Variations */}
            <div className="space-y-5 lg:col-span-5">
              <Panel testid="research-evidence-panel" kicker="Numbered sources" title={`Evidence (${result.evidence?.length || 0})`}>
                <ul className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {(result.evidence || []).map((ev) => (
                    <li
                      key={ev.id}
                      ref={(el) => (evidenceRefs.current[ev.num] = el)}
                      className={`rounded-xl border p-3 text-sm transition-colors ${
                        highlightedEv === ev.num
                          ? "border-cyan-300/70 bg-cyan-400/10"
                          : "border-white/[0.06] bg-white/[0.02]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono text-xs text-cyan-300">[{ev.num}] {ev.category || "Source"}</span>
                        <span className="font-mono text-[11px] text-zinc-500">{ev.date}</span>
                      </div>
                      <p className="mt-1 font-medium text-white">{ev.headline}</p>
                      {ev.excerpt && <p className="mt-1 text-xs text-zinc-400 line-clamp-2">{ev.excerpt}</p>}
                      <div className="mt-2 flex items-center justify-between text-xs text-zinc-400">
                        <span>{ev.source}</span>
                        {ev.url && <SourceLink href={ev.url} testid={`research-ev-link-${ev.num}`}>Open source</SourceLink>}
                      </div>
                    </li>
                  ))}
                </ul>
              </Panel>

              <Panel
                testid="research-live-3d-panel"
                kicker="Live market & 3D response"
                title={snap ? `${snap.symbol} · ${fmt(snap.price)} ${snap.currency}` : "Live Variations"}
                actions={snap ? <Delta v={snap.change_pct} /> : null}
              >
                {snap && (
                  <div className="mb-3 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2">
                      <p className="font-mono text-[10px] uppercase text-zinc-400">1Y Return</p>
                      <p className="mt-0.5 text-sm font-semibold"><Delta v={snap.return_1y_pct} /></p>
                    </div>
                    <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2">
                      <p className="font-mono text-[10px] uppercase text-zinc-400">Volatility</p>
                      <p className="mt-0.5 font-mono text-sm font-semibold text-white">{snap.volatility_pct}%</p>
                    </div>
                    <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2">
                      <p className="font-mono text-[10px] uppercase text-zinc-400">SMA 20/50</p>
                      <p className="mt-0.5 font-mono text-xs text-cyan-200">{fmt(snap.sma20, 0)} / {fmt(snap.sma50, 0)}</p>
                    </div>
                  </div>
                )}

                {sparkData.length > 2 && (
                  <div className="mb-3 h-24 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={sparkData}>
                        <defs>
                          <linearGradient id="sxSparkFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#34F5A6" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#34F5A6" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="i" hide />
                        <YAxis domain={["auto", "auto"]} hide />
                        <Tooltip
                          contentStyle={{ background: "#0c0e14", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }}
                          labelFormatter={() => "30D Close"}
                        />
                        <Area type="monotone" dataKey="price" stroke="#34F5A6" strokeWidth={2} fill="url(#sxSparkFill)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-zinc-400">3D Scenario Paths</p>
                    <SceneCanvas className="h-[175px]" camera={{ position: [0, 0.5, 6.2], fov: 45 }} testid="research-3d-scenarios">
                      <ScenarioPaths scenarios={result.answer?.scenarios || []} />
                    </SceneCanvas>
                  </div>
                  <div>
                    <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-zinc-400">3D Agent Confidence</p>
                    <SceneCanvas className="h-[175px]" camera={{ position: [0, 1.2, 6], fov: 45 }} testid="research-3d-bars">
                      <ScoreBars items={barItems} active={activeBar} onSelect={setActiveBar} />
                    </SceneCanvas>
                  </div>
                </div>
                <div className="mt-3">
                  <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-zinc-400">3D Bull vs Bear Balance · 4 AI Agents</p>
                  <SceneCanvas className="h-[185px]" camera={{ position: [0, 0.4, 5.8], fov: 45 }} testid="research-3d-bull-bear">
                    <BullBearScene />
                  </SceneCanvas>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {agents.map((ag, idx) => {
                      const styleMap = {
                        bull: { box: "border-rose-400/45 bg-rose-500/[0.08]", title: "text-rose-300" },
                        bear: { box: "border-emerald-400/45 bg-emerald-500/[0.08]", title: "text-emerald-300" },
                        neutral: { box: "border-amber-400/45 bg-amber-400/[0.08]", title: "text-amber-300" },
                        threat: { box: "border-violet-400/45 bg-violet-500/[0.08]", title: "text-violet-300" },
                      };
                      const st = styleMap[ag.id] || styleMap.neutral;
                      return (
                        <motion.div
                          key={ag.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.35, delay: idx * 0.06 }}
                          whileHover={{ y: -3, scale: 1.02 }}
                          className={`rounded-xl border p-3 transition-shadow ${st.box}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className={`font-display text-xs font-bold ${st.title}`}>
                              {ag.name}
                            </span>
                            <span className="font-mono text-[10px] text-zinc-300">
                              {Math.round((ag.confidence || 0.5) * 100)}% conf
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-zinc-400">{ag.role} · {ag.provider || "Active"}</p>
                          {ag.summary && <p className="mt-1.5 text-xs leading-relaxed text-zinc-200 line-clamp-3">{ag.summary}</p>}
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-zinc-400">
                  {(result.answer?.scenarios || []).map((s) => (
                    <span key={s.id} className="font-mono" style={{ color: SCEN_COLORS[s.id] }}>
                      {s.label}: {s.probability}%
                    </span>
                  ))}
                </div>
              </Panel>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
