import { useState } from "react";
import { Bookmark, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiSend, clientId, useApi } from "@/lib/api";
import { Badge, PageHead, Panel, StateView, modeOf } from "@/components/app/kit";

export default function Briefing() {
  const b = useApi("/briefing?length=long");
  const cid = clientId();
  const saved = useApi(`/briefings?client_id=${cid}`);
  const [busy, setBusy] = useState(false);
  const items = Array.isArray(saved.data?.items) ? saved.data.items : [];
  const save = async () => {
    setBusy(true);
    try { await apiSend("/briefings", "POST", { client_id: cid, title: b.data.title, summary: b.data.summary }); toast.success("Added to briefing history"); saved.reload(); } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };
  const remove = async (id) => { try { await apiSend(`/briefings/${id}?client_id=${cid}`, "DELETE"); saved.reload(); } catch (e) { toast.error(e.message); } };

  return (
    <div>
      <PageHead kicker="Daily briefing" title={b.data?.title || "Daily briefing"} badges={<Badge mode={modeOf(b)} testid="briefing-mode" />}>Market overview, watchlist highlights, and major news and risk signals.</PageHead>
      <div className="grid gap-5 lg:grid-cols-12">
        <Panel testid="briefing-panel" className="lg:col-span-7" kicker="Today" title="Briefing" actions={<button data-testid="save-briefing" disabled={!b.data || busy} onClick={save} className="sx-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold disabled:opacity-50"><Bookmark className="h-4 w-4" />{busy ? "Saving…" : "Save to history"}</button>}>
          <StateView q={b} testid="briefing" rows={5}>
            {(b.data?.sections ?? []).map((s) => (
              <div key={s.heading} className="mb-5 last:mb-0">
                <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">{s.heading}</h3>
                <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-sm text-zinc-200">{s.items.map((it) => <li key={it}>{it}</li>)}</ul>
              </div>
            ))}
          </StateView>
        </Panel>
        <Panel testid="history-panel" className="lg:col-span-5" kicker="Briefing history" title={`${items.length} saved`}>
          <StateView q={saved} testid="history" isEmpty={() => !items.length} empty="No saved briefings yet.">
            <ul className="flex flex-col gap-2">{items.map((it) => <li key={it.id} data-testid={`saved-${it.id}`} className="rounded-xl border border-white/[0.06] p-3"><div className="flex items-start justify-between gap-3"><div><p className="text-sm text-white">{it.title}</p><p className="text-xs text-zinc-400">{new Date(it.created_at).toLocaleString()}</p></div><button aria-label="Delete briefing" data-testid={`delete-${it.id}`} onClick={() => remove(it.id)} className="grid h-8 w-8 place-items-center rounded-lg text-zinc-400 hover:bg-rose-500/10 hover:text-rose-300"><Trash2 className="h-4 w-4" /></button></div><p className="mt-2 line-clamp-3 text-xs text-zinc-300">{it.summary}</p></li>)}</ul>
          </StateView>
        </Panel>
      </div>
    </div>
  );
}
