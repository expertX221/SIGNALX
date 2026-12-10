import { useEffect, useState } from "react";

const BASE = process.env.REACT_APP_BACKEND_URL || (typeof window !== "undefined" ? window.location.origin : "");
const cache = new Map();
const inFlight = new Map();
export const STALE_MS = 5 * 60 * 1000;

async function request(path, opts) {
  if (!BASE) throw new Error("API URL is not configured (REACT_APP_BACKEND_URL).");
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, opts);
  } catch {
    throw new Error("Can't reach the SIGNALX server. Check your connection.");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof body?.detail === "string" ? body.detail : `Request failed (${res.status})`);
  return body;
}

export const apiGet = (path) => {
  const active = inFlight.get(path);
  if (active) return active;
  const pending = request(path).finally(() => inFlight.delete(path));
  inFlight.set(path, pending);
  return pending;
};
export const apiSend = (path, method, data) =>
  request(path, { method, headers: { "Content-Type": "application/json" }, body: data ? JSON.stringify(data) : undefined });

export function useApi(path) {
  const [tick, setTick] = useState(0);
  const [state, setState] = useState({ data: null, loading: !!path, error: null, fetchedAt: null, stale: false });

  useEffect(() => {
    if (!path) return undefined;
    let alive = true;
    const c = cache.get(path);
    setState({ data: c?.data ?? null, loading: !c?.data, error: null, fetchedAt: c?.at ?? null, stale: !!c?.data });
    apiGet(path)
      .then((d) => {
        if (!alive) return;
        cache.set(path, { data: d, at: Date.now() });
        setState({ data: d, loading: false, error: null, fetchedAt: Date.now(), stale: false });
      })
      .catch((e) => {
        if (!alive) return;
        const cached = cache.get(path);
        setState({ data: cached?.data ?? null, loading: false, error: e.message, fetchedAt: cached?.at ?? null, stale: !!cached });
      });
    return () => { alive = false; };
  }, [path, tick]);

  return { ...state, reload: () => setTick((t) => t + 1) };
}

export function clientId() {
  let id = localStorage.getItem("sx-client");
  if (!id) {
    id = (crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`).replace(/[^a-z0-9-]/gi, "");
    localStorage.setItem("sx-client", id);
  }
  return id;
}

export const fmt = (v, d = 2) => (typeof v === "number" ? v.toLocaleString("en-IN", { maximumFractionDigits: d, minimumFractionDigits: d }) : "—");
export const inr = (v) => (typeof v === "number" ? `₹${Math.round(v).toLocaleString("en-IN")}` : "—");
