import { ReactNode, useId } from "react";
import { cn } from "@/lib/utils";

export function Panel({
  children,
  className,
  title,
  tag,
  accent = "violet",
}: {
  children: ReactNode;
  className?: string;
  title?: string;
  tag?: string;
  accent?: "violet" | "pink" | "blue";
}) {
  const accentColor =
    accent === "pink" ? "var(--neon-pink)" : accent === "blue" ? "var(--neon-blue)" : "var(--violet-neon)";
  return (
    <div
      className={cn(
        "glass-panel group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-0.5",
        className,
      )}
      style={{ ["--accent" as never]: accentColor }}
    >
      {/* corner brackets */}
      <Corner pos="tl" />
      <Corner pos="tr" />
      <Corner pos="bl" />
      <Corner pos="br" />

      {title && (
        <div className="mb-4 flex items-center justify-between">
          <div>
            {tag && (
              <div
                className="text-[10px] tracking-[0.35em] opacity-70"
                style={{ color: accentColor }}
              >
                {tag}
              </div>
            )}
            <h3
              className="text-sm font-bold uppercase tracking-[0.2em] text-foreground/95"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {title}
            </h3>
          </div>
          <div className="flex gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-neon shadow-[0_0_8px_var(--violet-neon)]" />
            <span className="h-1.5 w-1.5 rounded-full bg-neon-pink/60" />
            <span className="h-1.5 w-1.5 rounded-full bg-neon-blue/60" />
          </div>
        </div>
      )}
      {children}
    </div>
  );
}

function Corner({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) {
  const map: Record<string, string> = {
    tl: "top-0 left-0 border-t border-l",
    tr: "top-0 right-0 border-t border-r",
    bl: "bottom-0 left-0 border-b border-l",
    br: "bottom-0 right-0 border-b border-r",
  };
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute h-3 w-3 ${map[pos]} border-violet-neon/70 transition-all duration-300 group-hover:h-5 group-hover:w-5`}
    />
  );
}

export function NeonBar({
  value,
  max = 100,
  accent = "violet",
  height = 8,
}: {
  value: number;
  max?: number;
  accent?: "violet" | "pink" | "blue" | "rainbow";
  height?: number;
}) {
  const pct = Math.min(100, (value / max) * 100);
  const grad =
    accent === "rainbow"
      ? "linear-gradient(90deg, var(--violet-neon), var(--neon-pink), var(--neon-blue))"
      : accent === "pink"
        ? "linear-gradient(90deg, var(--neon-pink), var(--violet-neon))"
        : accent === "blue"
          ? "linear-gradient(90deg, var(--neon-blue), var(--violet-neon))"
          : "linear-gradient(90deg, var(--violet-deep), var(--violet-neon))";
  return (
    <div
      className="relative w-full overflow-hidden rounded-sm bg-obsidian/70"
      style={{ height, boxShadow: "inset 0 0 6px rgba(0,0,0,0.6)" }}
    >
      <div
        className="h-full transition-[width] duration-700 ease-out"
        style={{
          width: `${pct}%`,
          background: grad,
          boxShadow: "0 0 12px var(--violet-neon)",
        }}
      />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent 0, transparent 6px, rgba(0,0,0,0.4) 6px, rgba(0,0,0,0.4) 7px)",
        }}
      />
    </div>
  );
}

export function ProgressRing({
  value,
  label,
  caption,
  accent = "violet",
  size = 148,
}: {
  value: number;
  label: string;
  caption: string;
  accent?: "violet" | "pink" | "blue";
  size?: number;
}) {
  const id = useId().replace(/:/g, "");
  const pct = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const end =
    accent === "pink" ? "var(--neon-pink)" : accent === "blue" ? "var(--neon-blue)" : "var(--violet-neon)";
  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120" aria-hidden>
          <circle cx="60" cy="60" r={radius} stroke="oklch(0.65 0.28 305 / 0.15)" strokeWidth="4" fill="none" />
          <circle
            cx="60"
            cy="60"
            r={radius}
            stroke={`url(#${id})`}
            strokeWidth="4"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - pct / 100)}
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 10px ${end})`, transition: "stroke-dashoffset 0.7s ease-out" }}
          />
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--violet-neon)" />
              <stop offset="100%" stopColor={end} />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="font-mono text-3xl neon-text" style={{ fontFamily: "var(--font-display)" }}>{pct}%</div>
          <div className="mt-1 text-[10px] tracking-[0.28em] text-muted-foreground">{caption}</div>
        </div>
      </div>
      <div className="mt-2 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{label}</div>
    </div>
  );
}

export function Stat({
  label,
  value,
  unit,
  accent = "violet",
}: {
  label: string;
  value: string | number;
  unit?: string;
  accent?: "violet" | "pink" | "blue";
}) {
  const cls =
    accent === "pink" ? "neon-text-pink" : accent === "blue" ? "neon-text-blue" : "neon-text";
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
        {label}
      </div>
      <div className={`mt-1 font-mono text-2xl font-bold ${cls}`}>
        {value}
        {unit && <span className="ml-1 text-xs opacity-70">{unit}</span>}
      </div>
    </div>
  );
}
