import { useEffect, useState } from "react";
import { motion, AnimatePresence, useScroll } from "framer-motion";
import { Menu, X, Download } from "lucide-react";
import { NAV, ZIP_URL } from "@/data/content";
import { scrollToId } from "@/lib/pointer";
import { Logo } from "./ui";

export default function Nav() {
  const { scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const go = (id) => { setOpen(false); scrollToId(id); };

  return (
    <>
      <motion.div className="fixed left-0 right-0 top-0 z-[60] h-[2px] origin-left glow-line" style={{ scaleX: scrollYProgress }} />
      <header data-testid="site-nav" className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${scrolled ? "glass" : ""}`}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <button data-testid="nav-logo" onClick={() => go("top")} className="flex items-center gap-2.5">
            <Logo />
            <span className="font-display text-lg font-extrabold tracking-[0.08em] text-white">SIGNAL<span className="text-emerald-300">X</span></span>
          </button>
          <nav className="hidden 2xl:flex items-center gap-1">
            {NAV.map(([id, label]) => (
              <button key={id} data-testid={`nav-link-${id}`} onClick={() => go(id)} className="rounded-full whitespace-nowrap px-3 py-1.5 font-mono text-xs uppercase tracking-widest text-zinc-400 transition-colors hover:text-white hover:bg-white/5">
                {label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a data-testid="nav-download-zip" href={ZIP_URL} download className="hidden sm:inline-flex items-center gap-2 rounded-full btn-ghost px-4 py-2 text-sm text-white">
              <Download className="h-4 w-4" /> ZIP
            </a>
            <button data-testid="nav-open-desk" onClick={() => { window.location.hash = "desk/overview"; }} className="hidden sm:inline-flex whitespace-nowrap rounded-full btn-signal px-4 py-2 text-sm font-semibold">
              Open research desk
            </button>
            <button data-testid="nav-menu-toggle" onClick={() => setOpen((o) => !o)} className="2xl:hidden rounded-full btn-ghost p-2 text-white" aria-label="Menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div data-testid="mobile-menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-[#06070A]/95 backdrop-blur-xl pt-24 px-6 2xl:hidden overflow-y-auto">
            <div className="flex flex-col gap-1">
              {NAV.map(([id, label], i) => (
                <motion.button key={id} data-testid={`mobile-nav-${id}`} onClick={() => go(id)} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="flex items-baseline gap-4 py-2 text-left">
                  <span className="font-mono text-xs text-emerald-300">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display text-3xl font-bold text-white">{label}</span>
                </motion.button>
              ))}
            </div>
            <a href={ZIP_URL} download className="mt-8 inline-flex rounded-full btn-signal px-5 py-3 text-sm font-semibold">Download site ZIP</a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
