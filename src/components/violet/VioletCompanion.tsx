import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import violetImg from "@/assets/violet-companion.png";

const quotes = [
  "One clear sentence is a good beginning.",
  "Review the words you actually find difficult.",
  "Listen again. Notice one new detail.",
  "Practice first. Confidence follows.",
  "A saved attempt is evidence of your work.",
  "Speak English like the future is listening.",
];

export function VioletCompanion() {
  const [scrollY, setScrollY] = useState(0);
  const [visible, setVisible] = useState(true);
  const [quote, setQuote] = useState(0);
  const [bubble, setBubble] = useState(true);
  const [reacting, setReacting] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // React to clicks anywhere
  useEffect(() => {
    const onClick = () => {
      setReacting(true);
      setTimeout(() => setReacting(false), 400);
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setBubble(false);
      setTimeout(() => {
        setQuote((q) => (q + 1) % quotes.length);
        setBubble(true);
      }, 400);
    }, 7000);
    return () => clearInterval(id);
  }, []);

  if (!visible) {
    return (
      <Button variant="ghost" onClick={() => setVisible(true)} className="btn-hud fixed bottom-6 right-6 z-40">
        Summon Violet
      </Button>
    );
  }

  return (
    <div className="pointer-events-none fixed bottom-0 right-0 z-30 hidden h-[70vh] max-h-[700px] w-72 xl:block">
      <AnimatePresence>
        {bubble && (
          <motion.div key={quote}
            initial={{ opacity: 0, y: 10, x: -20 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="pointer-events-auto absolute left-0 top-12 max-w-[12rem]">
            <div className="glass-panel relative px-4 py-3">
              <div className="text-[10px] tracking-[0.3em] text-violet-neon/80">VIOLET</div>
              <div className="mt-1 text-sm text-foreground/90">{quotes[quote]}</div>
              <div className="absolute -bottom-2 right-10 h-3 w-3 rotate-45 border-b border-r border-violet-neon/40 bg-charcoal/70" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Character with breathing + idle sway + click reaction */}
      <motion.img
        src={violetImg}
        alt="Violet — your English learning companion"
        width={1024} height={1024} loading="lazy"
        animate={reacting
          ? { rotate: [0, -2, 2, 0], scale: [1, 1.04, 1] }
          : { rotate: [0, 0.6, 0, -0.6, 0], y: [0, -4, 0, 4, 0] }}
        transition={reacting
          ? { duration: 0.4 }
          : { duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-0 right-0 h-full w-auto animate-breathe object-contain"
        style={{ transform: `translateY(${Math.min(scrollY * 0.04, 30)}px)` }}
      />

      {/* Blink overlay */}
      <div aria-hidden
        className="violet-eye-mask absolute bottom-[58%] right-[18%] h-2 w-32 rounded-full bg-obsidian/80"
        style={{ filter: "blur(2px)" }} />

      <Button variant="ghost" onClick={() => setVisible(false)}
        className="pointer-events-auto absolute right-4 top-4 rounded border border-violet-neon/40 bg-obsidian/70 px-2 py-1 text-[10px] tracking-widest text-violet-neon/80 hover:bg-violet-neon/20">
        HIDE
      </Button>
    </div>
  );
}
