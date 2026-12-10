import { useEffect, useRef, useState } from "react";
import { Bot, Send, UserRound, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { apiSend } from "@/lib/api";
import { Badge, PageHead, Panel, SymbolSelect } from "@/components/app/kit";

const INTRO = {
  role: "assistant",
  text: "Hi, I’m SIGNALX AI. Ask me about the selected market, price action, evidence, portfolio concepts, or how the five research agents work.",
  provider: "SIGNALX",
};

export default function Chat({ symbol, setSymbol, symbols }) {
  const [messages, setMessages] = useState([INTRO]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [includeMarket, setIncludeMarket] = useState(true);
  const bottom = useRef(null);

  useEffect(() => bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" }), [messages, busy]);

  const send = async (event) => {
    event?.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    const prior = messages.filter((message) => message !== INTRO).slice(-8).map((message) => ({ role: message.role, content: message.text }));
    setMessages((current) => [...current, { role: "user", text }]);
    setDraft("");
    setBusy(true);
    try {
      const result = await apiSend("/chat", "POST", { message: text, symbol: includeMarket ? symbol : null, history: prior });
      setMessages((current) => [...current, { role: "assistant", text: result.answer, provider: result.provider, sources: result.sources || [] }]);
    } catch (error) {
      toast.error(error.message);
      setMessages((current) => [...current, { role: "assistant", text: "I couldn’t reach the research service. " + error.message, provider: "Connection status" }]);
    } finally {
      setBusy(false);
    }
  };

  const reset = () => setMessages([INTRO]);

  return (
    <div>
      <PageHead kicker="SIGNALX assistant" title="AI Research Chat" badges={<><Badge mode="live">Market context</Badge>{includeMarket && <SymbolSelect symbols={symbols} value={symbol} onChange={setSymbol} testid="chat-symbol" />}</>}>
        Ask a question in a dedicated chat. When market context is on, SIGNALX includes the selected symbol’s latest price snapshot and available headlines.
      </PageHead>
      <Panel testid="ai-chat-panel" className="mx-auto max-w-5xl" kicker="Conversation" title="Research copilot" actions={
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-xs text-zinc-300">
            <input data-testid="chat-market-context" type="checkbox" checked={includeMarket} onChange={(event) => setIncludeMarket(event.target.checked)} className="accent-emerald-300" />
            Include market context
          </label>
          <button data-testid="chat-reset" onClick={reset} className="sx-btn-ghost inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs"><RotateCcw className="h-3.5 w-3.5" />New chat</button>
        </div>
      } bodyClass="p-0">
        <div className="flex min-h-[55vh] flex-col">
          <div data-testid="chat-messages" aria-live="polite" className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {messages.map((message, index) => (
              <motion.div key={index + "-" + message.role} initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} className={"flex gap-3 " + (message.role === "user" ? "flex-row-reverse" : "")}>
                <span className={"grid h-8 w-8 shrink-0 place-items-center rounded-full border " + (message.role === "user" ? "border-cyan-300/30 bg-cyan-300/10 text-cyan-200" : "border-emerald-300/30 bg-emerald-300/10 text-emerald-200")}>
                  {message.role === "user" ? <UserRound className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </span>
                <div className={"max-w-[88%] rounded-2xl border px-4 py-3 " + (message.role === "user" ? "border-cyan-300/20 bg-cyan-400/[0.07]" : "border-white/[0.07] bg-white/[0.025]")}>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-100">{message.text}</p>
                  {message.provider && <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-zinc-500">{message.provider}</p>}
                  {message.sources?.length > 0 && <ul className="mt-2 flex flex-wrap gap-2">{message.sources.slice(0, 4).map((source, i) => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer" className="text-xs text-cyan-300 underline decoration-cyan-300/30 underline-offset-2">{source.source || "Source"} {i + 1}</a></li>)}</ul>}
                </div>
              </motion.div>
            ))}
            {busy && <div className="flex items-center gap-3 text-sm text-zinc-400"><span className="grid h-8 w-8 place-items-center rounded-full border border-emerald-300/30 bg-emerald-300/10 text-emerald-200"><Bot className="h-4 w-4" /></span><span className="animate-pulse">Checking market context and preparing a response…</span></div>}
            <div ref={bottom} />
          </div>
          <form onSubmit={send} className="border-t border-white/[0.07] p-3 sm:p-4">
            <label className="sr-only" htmlFor="signalx-chat-input">Ask SIGNALX AI</label>
            <div className="flex items-end gap-2">
              <textarea id="signalx-chat-input" data-testid="chat-input" value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(event); } }} placeholder="Ask about a market move, research evidence, or risk…" rows={2} maxLength={2000} className="sx-input min-h-12 flex-1 resize-y rounded-xl px-4 py-3 text-sm" />
              <button data-testid="chat-send" type="submit" disabled={busy || !draft.trim()} className="sx-btn inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold disabled:opacity-50"><Send className="h-4 w-4" /><span className="hidden sm:inline">Send</span></button>
            </div>
            <p className="mt-2 px-1 text-[11px] text-zinc-500">Responses use configured Gemini and Groq providers. Market answers use the displayed data timestamp.</p>
          </form>
        </div>
      </Panel>
    </div>
  );
}
