import cityImg from "@/assets/cyber-city.jpg";
import { useEffect, useMemo, useState } from "react";

/**
 * Living cyberpunk metropolis background with stronger
 * dynamic lighting, deeper parallax, and roaming light orbs.
 */
export function CityBackground() {
  const [mouse, setMouse] = useState({ x: 0.5, y: 0.5 });
  const [t, setT] = useState(0);

  useEffect(() => {
    const onMove = (e: MouseEvent) =>
      setMouse({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
    window.addEventListener("mousemove", onMove);
    let raf = 0;
    const start = performance.now();
    const tick = () => {
      setT((performance.now() - start) / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  const rainDrops = useMemo(() => Array.from({ length: 70 }, (_, i) => ({
    left: Math.random() * 100, delay: Math.random() * 5,
    duration: 1.2 + Math.random() * 2.5, opacity: 0.25 + Math.random() * 0.55, key: i,
  })), []);

  const particles = useMemo(() => Array.from({ length: 45 }, (_, i) => ({
    left: Math.random() * 100, top: Math.random() * 100,
    size: 1 + Math.random() * 3, delay: Math.random() * 6,
    duration: 6 + Math.random() * 10,
    hue: Math.random() > 0.5 ? "var(--violet-neon)" : "var(--neon-pink)", key: i,
  })), []);

  const orbs = useMemo(() => Array.from({ length: 5 }, (_, i) => ({
    base: { x: 15 + i * 18, y: 30 + (i % 2) * 25 },
    speed: 0.15 + i * 0.05,
    radius: 8 + i * 3,
    color: i % 2 === 0 ? "var(--violet-neon)" : "var(--neon-pink)",
    key: i,
  })), []);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 transition-transform duration-500 ease-out"
        style={{ transform: `translate3d(${(mouse.x - 0.5) * -30}px, ${(mouse.y - 0.5) * -16}px, 0) scale(1.08)` }}>
        <img src={cityImg} alt="" aria-hidden className="h-full w-full object-cover opacity-60" width={1920} height={1080} />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/75 via-obsidian/40 to-obsidian" />
        <div className="absolute inset-0 mix-blend-screen opacity-50"
          style={{
            background: `radial-gradient(ellipse at ${30 + Math.sin(t * 0.3) * 10}% ${70 + Math.cos(t * 0.25) * 8}%, oklch(0.65 0.28 305 / 0.5), transparent 55%),
                         radial-gradient(ellipse at ${75 + Math.cos(t * 0.4) * 8}% ${30 + Math.sin(t * 0.3) * 10}%, oklch(0.72 0.27 350 / 0.4), transparent 50%)`,
          }} />
      </div>

      {/* Roaming light orbs — atmospheric movement */}
      {orbs.map((o) => {
        const x = o.base.x + Math.sin(t * o.speed) * 8;
        const y = o.base.y + Math.cos(t * o.speed * 0.7) * 6;
        return (
          <div key={o.key} className="absolute rounded-full"
            style={{
              left: `${x}%`, top: `${y}%`,
              width: `${o.radius * 2}rem`, height: `${o.radius * 2}rem`,
              transform: "translate(-50%, -50%)",
              background: `radial-gradient(circle, ${o.color} 0%, transparent 70%)`,
              opacity: 0.18,
              filter: "blur(20px)",
            }} />
        );
      })}

      {/* Animated grid floor */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(oklch(0.65 0.28 305 / 0.4) 1px, transparent 1px), linear-gradient(90deg, oklch(0.65 0.28 305 / 0.4) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          maskImage: "linear-gradient(to top, black, transparent 95%)",
          perspective: "600px", transform: "rotateX(60deg)", transformOrigin: "bottom",
          animation: "grid-move 6s linear infinite",
        }} />

      <div className="absolute inset-0">
        {rainDrops.map((d) => (
          <span key={d.key} className="absolute top-0 block w-px"
            style={{
              left: `${d.left}%`, height: "120px",
              background: "linear-gradient(to bottom, transparent, oklch(0.72 0.20 240 / 0.9), transparent)",
              opacity: d.opacity, animation: `rain ${d.duration}s linear ${d.delay}s infinite`,
            }} />
        ))}
      </div>

      <div className="absolute inset-0">
        {particles.map((p) => (
          <span key={p.key} className="absolute rounded-full"
            style={{
              left: `${p.left}%`, top: `${p.top}%`,
              width: p.size, height: p.size,
              background: p.hue as string,
              boxShadow: `0 0 ${p.size * 4}px ${p.hue}`,
              animation: `float-soft ${p.duration}s ease-in-out ${p.delay}s infinite`,
            }} />
        ))}
      </div>

      <div className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse at center, transparent 40%, oklch(0.05 0.02 275 / 0.9) 100%)" }} />

      <div className="absolute inset-0 opacity-[0.04] mix-blend-overlay"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent 0, transparent 2px, oklch(1 0 0) 2px, oklch(1 0 0) 3px)",
        }} />
    </div>
  );
}
