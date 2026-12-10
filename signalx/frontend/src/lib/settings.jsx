import { createContext, useContext, useEffect, useState } from "react";

const Ctx = createContext({ three: true, setThree: () => {}, reduced: false, prefs: {}, setPref: () => {} });

const DEFAULT_PREFS = { accent: "emerald", currency: "INR", chartRange: "3M", chartMode: "Candlestick", timestamps: true };
export const USD_RATE = 83;
export const money = (v, cur = "INR") => (typeof v === "number" ? (cur === "USD" ? `$${(v / USD_RATE).toLocaleString("en-US", { maximumFractionDigits: 0 })}` : `₹${Math.round(v).toLocaleString("en-IN")}`) : "—");

const mq = (q) => typeof window !== "undefined" && window.matchMedia(q).matches;

export function SettingsProvider({ children }) {
  const [reduced, setReduced] = useState(() => mq("(prefers-reduced-motion: reduce)"));
  const [three, setThree] = useState(() => {
    const v = localStorage.getItem("sx-3d");
    return v !== null ? v === "1" : !mq("(prefers-reduced-motion: reduce)");
  });

  useEffect(() => { localStorage.setItem("sx-3d", three ? "1" : "0"); }, [three]);
  const [prefs, setPrefs] = useState(() => {
    try { return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem("sx-prefs")) }; } catch { return DEFAULT_PREFS; }
  });
  useEffect(() => {
    localStorage.setItem("sx-prefs", JSON.stringify(prefs));
    document.documentElement.dataset.accent = prefs.accent;
  }, [prefs]);
  const setPref = (k, v) => setPrefs((p) => ({ ...p, [k]: v }));
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);

  return <Ctx.Provider value={{ three, setThree, reduced, prefs, setPref }}>{children}</Ctx.Provider>;
}

export const useSettings = () => useContext(Ctx);
