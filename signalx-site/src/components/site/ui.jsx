import { useRef } from "react";
import { motion, useSpring } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

export const Reveal = ({ children, delay = 0, className = "", y = 32 }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.9, ease: EASE, delay }}
  >
    {children}
  </motion.div>
);

export const SectionHead = ({ part, kicker, title, accent = "var(--em)", children }) => (
  <Reveal className="max-w-3xl">
    <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.3em]" style={{ color: accent }}>
      <span>{part}</span>
      <span className="h-px w-10 bg-current" />
      <span>{kicker}</span>
    </div>
    <h2 className="font-display mt-5 text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.02] tracking-tight text-white">{title}</h2>
    {children && <p className="mt-6 text-base md:text-lg text-zinc-300 leading-relaxed">{children}</p>}
  </Reveal>
);

export function TiltCard({ children, className = "", accent = "#34F5A6", testid, onEnter, onClick, active }) {
  const ref = useRef(null);
  const rx = useSpring(0, { stiffness: 180, damping: 18 });
  const ry = useSpring(0, { stiffness: 180, damping: 18 });
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    ry.set((x - 0.5) * 9);
    rx.set((0.5 - y) * 9);
    ref.current.style.setProperty("--mx", `${x * 100}%`);
    ref.current.style.setProperty("--my", `${y * 100}%`);
  };
  const leave = () => { rx.set(0); ry.set(0); };
  return (
    <motion.div
      ref={ref}
      data-testid={testid}
      onPointerMove={move}
      onPointerLeave={leave}
      onPointerEnter={onEnter}
      onClick={onClick}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900, "--ac": accent }}
      className={`tilt-card ${active ? "is-active" : ""} ${className}`}
    >
      {children}
    </motion.div>
  );
}

export const Logo = ({ className = "h-8 w-8" }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="pwg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#34F5A6" />
        <stop offset=".55" stopColor="#22D3EE" />
        <stop offset="1" stopColor="#A78BFA" />
      </linearGradient>
    </defs>
    <path d="M14 14l36 36M50 14L14 50" stroke="url(#pwg)" strokeWidth="5" strokeLinecap="round" opacity=".45" />
    <path d="M4 34h13l6-14 9 26 7-18 4 6h17" fill="none" stroke="url(#pwg)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Section = ({ id, children, className = "" }) => (
  <section id={id} data-testid={`section-${id}`} className={`relative mx-auto max-w-7xl px-5 sm:px-8 py-24 md:py-36 ${className}`}>
    {children}
  </section>
);
