import { useEffect, useRef, useState } from "react";
import { useSettings } from "@/lib/settings";

const INTERACTIVE = "a,button,input,select,textarea,label,[role=button],[role=tab],[data-cursor]";

export default function Cursor() {
  const { reduced } = useSettings();
  const [enabled] = useState(() => window.matchMedia("(pointer: fine)").matches);
  const dot = useRef(null);
  const ring = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;
    const root = document.documentElement;
    root.classList.add("sx-cursor");
    let x = -100, y = -100, rx = -100, ry = -100, id, hover = false;
    const move = (e) => {
      x = e.clientX; y = e.clientY;
      const h = !!e.target.closest?.(INTERACTIVE);
      if (h !== hover) { hover = h; ring.current?.classList.toggle("is-hover", h); }
    };
    const down = (e) => {
      if (reduced) return;
      const r = document.createElement("span");
      r.className = "sx-ripple";
      r.style.left = `${e.clientX}px`;
      r.style.top = `${e.clientY}px`;
      document.body.appendChild(r);
      setTimeout(() => r.remove(), 600);
    };
    const leave = () => { x = -100; y = -100; rx = -100; ry = -100; };
    const loop = () => {
      const k = reduced ? 1 : 0.2;
      rx += (x - rx) * k; ry += (y - ry) * k;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      id = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    document.addEventListener("mouseleave", leave);
    id = requestAnimationFrame(loop);
    return () => {
      root.classList.remove("sx-cursor");
      cancelAnimationFrame(id);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      document.removeEventListener("mouseleave", leave);
    };
  }, [enabled, reduced]);

  if (!enabled) return null;
  return (
    <>
      <div ref={ring} className="sx-ring" aria-hidden="true"><span /></div>
      <div ref={dot} className="sx-dot" aria-hidden="true" />
    </>
  );
}
