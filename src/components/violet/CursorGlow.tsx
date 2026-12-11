import { useEffect, useRef } from "react";

/**
 * Cursor aura + particle trail. Desktop only.
 */
export function CursorGlow() {
  const glowRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let gx = x;
    let gy = y;
    let last = 0;
    let raf = 0;

    const move = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      const now = performance.now();
      if (now - last > 40 && trailRef.current) {
        last = now;
        const p = document.createElement("span");
        p.className = "violet-trail-dot";
        p.style.left = `${x}px`;
        p.style.top = `${y}px`;
        trailRef.current.appendChild(p);
        setTimeout(() => p.remove(), 900);
      }
    };

    const loop = () => {
      gx += (x - gx) * 0.18;
      gy += (y - gy) * 0.18;
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${gx - 200}px, ${gy - 200}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("mousemove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div
        ref={glowRef}
        className="pointer-events-none fixed left-0 top-0 z-[60] h-[400px] w-[400px] hidden md:block"
        style={{
          background:
            "radial-gradient(circle, oklch(0.65 0.28 305 / 0.18), transparent 60%)",
          mixBlendMode: "screen",
        }}
      />
      <div
        ref={trailRef}
        className="pointer-events-none fixed inset-0 z-[60] hidden md:block overflow-hidden"
      />
    </>
  );
}
