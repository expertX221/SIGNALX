import { useState } from "react";
import { ArrowLeft, Bell, ChevronDown, HelpCircle, MessageSquareText, Mic, Newspaper, Search, Settings, Box, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Logo } from "@/components/site/ui";
import { useSettings } from "@/lib/settings";
import { useApi } from "@/lib/api";

export const TABS = [["overview", "Overview"], ["market", "Market"], ["debate", "Debate"], ["evidence", "Evidence"], ["portfolio", "Portfolio"], ["simulator", "Simulator"], ["research", "AI Research"]];
export const MORE = [["chat", "AI Chat", MessageSquareText], ["voice", "Voice Copilot", Mic], ["briefing", "Daily Briefing", Newspaper]];
const LV = { high: "text-rose-300", medium: "text-amber-300", info: "text-cyan-300" };

const Choice = ({ label, value, options, onChange, testid }) => (
  <div>
    <p className="text-xs text-zinc-400">{label}</p>
    <div className="mt-1.5 flex flex-wrap gap-1.5">
      {options.map((o) => <button key={o} data-testid={`${testid}-${o}`} aria-pressed={value === o} onClick={() => onChange(o)} className="sx-chip rounded-full px-3 py-1 text-xs">{o}</button>)}
    </div>
  </div>
);

function SettingsDialog({ open, onOpenChange }) {
  const { three, setThree, prefs, setPref } = useSettings();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="settings-dialog" className="border-white/10 bg-[#0c0e14] text-zinc-100">
        <DialogHeader><DialogTitle className="font-display">Settings</DialogTitle><DialogDescription className="text-zinc-400">Saved in this browser.</DialogDescription></DialogHeader>
        <div className="flex flex-col gap-4">
          <Choice label="Theme accent" value={prefs.accent} options={["emerald", "cyan", "violet"]} onChange={(v) => setPref("accent", v)} testid="pref-accent" />
          <Choice label="Currency (USD display uses an approximate ₹83 conversion)" value={prefs.currency} options={["INR", "USD"]} onChange={(v) => setPref("currency", v)} testid="pref-currency" />
          <Choice label="Default chart range" value={prefs.chartRange} options={["1D", "1W", "1M", "3M", "6M", "1Y"]} onChange={(v) => setPref("chartRange", v)} testid="pref-range" />
          <Choice label="Default chart mode" value={prefs.chartMode} options={["Line", "Candlestick", "Volume"]} onChange={(v) => setPref("chartMode", v)} testid="pref-mode" />
          <label className="flex items-center justify-between text-sm">Show data-source timestamps <Switch data-testid="pref-timestamps" checked={prefs.timestamps} onCheckedChange={(v) => setPref("timestamps", v)} /></label>
          <label className="flex items-center justify-between text-sm">3D views <Switch data-testid="pref-3d" checked={three} onCheckedChange={setThree} /></label>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function HelpDialog({ open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="help-dialog" className="border-white/10 bg-[#0c0e14] text-zinc-100">
        <DialogHeader><DialogTitle className="font-display">About SIGNALX</DialogTitle><DialogDescription className="text-zinc-400">Help and project information</DialogDescription></DialogHeader>
        <div className="flex flex-col gap-3 text-sm text-zinc-300">
          <p>SIGNALX brings market context and cited evidence together, compares bullish and bearish analyses, flags potential threats, reviews portfolio exposure and lets you explore hypothetical scenarios.</p>
          <p><span className="text-white">Data:</span> market prices and available headlines are fetched from Yahoo Finance via yfinance. Provider delays may apply; simulator scenarios are hypothetical.</p>
          <p><span className="text-white">Tips:</span> use the search box to jump to any symbol, drag your pointer over 3D views to tilt them, and switch 3D off in Settings for a lighter view.</p>
          <p className="text-xs text-zinc-400">Research and simulation only. No personalised investment advice. No trades are placed.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Tab({ id, label, active, onSelect }) {
  return (
    <button role="tab" aria-selected={active} data-testid={`tab-${id}`} onClick={() => onSelect(id)} className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-sm transition-colors ${active ? "text-white" : "text-zinc-400 hover:text-white"}`}>
      {active && <motion.span layoutId="desk-tab" className="absolute inset-0 rounded-full border border-emerald-300/40 bg-emerald-300/10" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
      <span className="relative inline-flex items-center gap-1.5">
        {id === "research" && <Sparkles className="h-3.5 w-3.5 text-emerald-300" />}
        {label}
      </span>
    </button>
  );
}

export default function DeskShell({ tab, onTab, symbols, onSymbol, onExit }) {
  const [q, setQ] = useState("");
  const [dlg, setDlg] = useState(null);
  const notes = useApi("/notifications");
  const items = notes.data?.items ?? [];
  const submit = (e) => {
    e.preventDefault();
    const hit = symbols.find((s) => s.symbol.toLowerCase() === q.trim().toLowerCase()) || symbols.find((s) => s.name.toLowerCase().includes(q.trim().toLowerCase()));
    if (hit && q.trim()) { onSymbol(hit.symbol); onTab("market"); setQ(""); }
  };
  const tabs = (
    <>
      {TABS.map(([id, l]) => <Tab key={id} id={id} label={l} active={tab === id} onSelect={onTab} />)}
      <DropdownMenu>
        <DropdownMenuTrigger data-testid="tab-more" className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-sm ${MORE.some(([id]) => id === tab) ? "bg-emerald-300/10 text-white" : "text-zinc-400 hover:text-white"}`}>More <ChevronDown className="h-3.5 w-3.5" /></DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="border-white/10 bg-[#0c0e14] text-zinc-100">
          {MORE.map(([id, l, I]) => <DropdownMenuItem key={id} data-testid={`more-${id}`} onSelect={() => onTab(id)} className="gap-2 focus:bg-white/10 focus:text-white"><I className="h-4 w-4 text-emerald-300" />{l}</DropdownMenuItem>)}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
  const icon = "grid h-9 w-9 place-items-center rounded-full border border-white/10 text-zinc-200 hover:border-emerald-300/50";
  return (
    <header data-testid="desk-header" className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#06070A]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:px-6">
        <button data-testid="desk-back" onClick={onExit} className="flex items-center gap-2" aria-label="Back to site">
          <ArrowLeft className="h-4 w-4 text-zinc-400" /><Logo className="h-7 w-7" />
          <span className="hidden sm:inline font-display font-extrabold tracking-[0.08em] text-white">SIGNAL<span className="text-emerald-300">X</span></span>
        </button>
        <nav role="tablist" aria-label="Desk" className="hidden xl:flex items-center gap-0.5 ml-4">{tabs}</nav>
        <form onSubmit={submit} className="relative ml-auto">
          <label className="sr-only" htmlFor="global-search">Search symbol</label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input id="global-search" list="sx-symbols" data-testid="global-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search symbol" className="sx-input w-32 sm:w-48 rounded-full py-2 pl-9 pr-3 text-sm" />
          <datalist id="sx-symbols">{symbols.map((s) => <option key={s.symbol} value={s.symbol}>{s.name}</option>)}</datalist>
        </form>
        <Popover>
          <PopoverTrigger data-testid="notifications-btn" className={`${icon} relative`} aria-label="Notifications"><Bell className="h-4 w-4" />{items.length > 0 && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-rose-400" />}</PopoverTrigger>
          <PopoverContent align="end" data-testid="notifications-panel" className="w-80 border-white/10 bg-[#0c0e14] text-zinc-100">
            <p className="font-mono text-[11px] uppercase tracking-widest text-emerald-300">Notifications</p>
            <ul className="mt-2 flex flex-col gap-2">{items.map((n) => <li key={n.id} className="rounded-lg border border-white/[0.06] p-2.5 text-sm"><p className={LV[n.level]}>{n.title}</p><p className="text-xs text-zinc-400">{n.detail}</p></li>)}</ul>
          </PopoverContent>
        </Popover>
        <button data-testid="settings-btn" onClick={() => setDlg("settings")} className={icon} aria-label="Settings"><Settings className="h-4 w-4" /></button>
        <button data-testid="help-btn" onClick={() => setDlg("help")} className={`${icon} hidden sm:grid`} aria-label="Help"><HelpCircle className="h-4 w-4" /></button>
        <span className="hidden md:inline-flex items-center gap-1 font-mono text-[11px] text-emerald-200"><Box className="h-3.5 w-3.5" />LIVE DATA</span>
      </div>
      <nav role="tablist" aria-label="Desk mobile" className="flex xl:hidden items-center gap-0.5 overflow-x-auto px-3 pb-2.5 [scrollbar-width:none]">{tabs}</nav>
      <SettingsDialog open={dlg === "settings"} onOpenChange={(o) => setDlg(o ? "settings" : null)} />
      <HelpDialog open={dlg === "help"} onOpenChange={(o) => setDlg(o ? "help" : null)} />
    </header>
  );
}
