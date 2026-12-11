import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const lines = [
  "INITIALIZING VIOLET NEXUS...",
  "> Opening English Academy............ OK",
  "> Loading A2–C1 curriculum............ OK",
  "> Preparing learning workspaces....... OK",
  "> Establishing Violet Companion....... OK",
  "ACADEMY READY.",
];

export function BootSequence({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (step < lines.length) {
      const t = setTimeout(() => setStep(step + 1), step === 0 ? 600 : 260);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setShow(false), 700);
    const t2 = setTimeout(onDone, 1300);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
    };
  }, [step, onDone]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05, filter: "blur(20px)" }}
          transition={{ duration: 0.6 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-obsidian"
        >
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "linear-gradient(oklch(0.65 0.28 305 / 0.25) 1px, transparent 1px), linear-gradient(90deg, oklch(0.65 0.28 305 / 0.25) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
          <div className="relative z-10 w-full max-w-2xl px-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="mb-10 text-center"
            >
              <div className="text-xs tracking-[0.6em] text-violet-neon/70">
                ENGLISH ACADEMY // A2 → C1
              </div>
              <h1
                className="mt-3 text-3xl sm:text-5xl font-black neon-text"
                style={{ fontFamily: "var(--font-display)" }}
              >
                VIOLET NEXUS
              </h1>
              <div className="mt-1 text-sm tracking-[0.4em] text-neon-pink/80">
                ENGLISH ACADEMY OS
              </div>
            </motion.div>

            <div className="glass-panel p-6 font-mono text-xs leading-relaxed">
              {lines.slice(0, step).map((l, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={
                    l.startsWith(">")
                      ? "text-foreground/80"
                      : "text-violet-neon font-bold tracking-wider"
                  }
                >
                  {l}
                  {i === step - 1 && (
                    <span className="ml-1 inline-block h-3 w-2 animate-pulse bg-violet-neon align-middle" />
                  )}
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(step / lines.length) * 100}%` }}
              className="mt-6 h-0.5 bg-gradient-to-r from-violet-neon via-neon-pink to-neon-blue"
              style={{ boxShadow: "0 0 12px var(--violet-neon)" }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
