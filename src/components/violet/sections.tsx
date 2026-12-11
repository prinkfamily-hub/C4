import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Panel, NeonBar, Stat } from "./HUD";
import { EnglishAcademy, LearningOverview } from "./EnglishAcademy";
import { useLearningState } from "@/lib/english-store";
import { nextLearningTask } from "@/lib/learning-engine";
import { Button } from "@/components/ui/button";
import { AcademicTasks, HierarchicalStudy, ProfileEditor, ExamCountdowns, useAcademicTasks } from "./AcademicWorkspace";
import {
  Play, Pause, RotateCcw, Crosshair, Zap, Sparkles, Lock, CheckCircle2,
  Flame, Plus, Trash2, Minus, Target, Calendar, Clock, BookOpen,
} from "lucide-react";
import {
  useLocalState, uid, subjectTotals, KEYS,
  DEFAULT_SUBJECTS, DEFAULT_SAT, DEFAULT_IELTS, DEFAULT_PROFILE, localDate,
  dailyTaskSnapshot, projectSnapshot,
  type OperatorProfile, type PersonalProject, type ProjectStatus,
  type Subject, type PlannerTask, type Priority, type Mission, type ScoreTrack,
  type LectureStatus, type FocusSession, type VocabWord,
} from "@/lib/violet-store";
import { OperationsHud } from "./OperationsHud";

/* ============================================================
   Operator profile
   ============================================================ */

/* ============================================================
   Hooks
   ============================================================ */

function useCountdown(targetISO: string) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, new Date(targetISO).getTime() - now);
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff / 3600000) % 24);
  const m = Math.floor((diff / 60000) % 60);
  const s = Math.floor((diff / 1000) % 60);
  return { d, h, m, s, diff };
}

function Countdown({ label, target }: { label: string; target: string }) {
  const { d, h, m, s } = useCountdown(target);
  return (
    <div className="rounded-sm border border-violet-neon/20 bg-obsidian/40 p-3 transition-all hover:border-violet-neon/60 hover:bg-obsidian/60">
      <div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{label}</div>
      <div className="mt-1 font-mono text-lg neon-text">
        {d}<span className="opacity-60 text-xs">d </span>
        {String(h).padStart(2, "0")}<span className="opacity-60 text-xs">h </span>
        {String(m).padStart(2, "0")}<span className="opacity-60 text-xs">m </span>
        {String(s).padStart(2, "0")}<span className="opacity-60 text-xs">s</span>
      </div>
    </div>
  );
}

function useSubjects()  { return useLocalState<Subject[]>(KEYS.subjects, DEFAULT_SUBJECTS); }
function useSAT()       { return useLocalState<ScoreTrack>(KEYS.sat, DEFAULT_SAT); }
function useIELTS()     { return useLocalState<ScoreTrack>(KEYS.ielts, DEFAULT_IELTS); }
function usePlanner()   { return useAcademicTasks(); }
function useMissions()  { return useLocalState<Mission[]>(KEYS.missions, []); }
function useFocusLog()  { return useLocalState<FocusSession[]>(KEYS.focusSessions, []); }
function useVocab()     { return useLocalState<VocabWord[]>(KEYS.vocab, []); }

/* helper: progress aggregate (uses chapter data when present) */
function aggregate(subjects: Subject[]) {
  let total = 0, done = 0, difficult = 0, revised = 0;
  for (const s of subjects) {
    const t = subjectTotals(s);
    total += t.total; done += t.done;
    difficult += t.difficult; revised += t.revised;
  }
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return { total, done, pct, remaining: total - done, difficult, revised };
}

/* ============================================================
   DASHBOARD
   ============================================================ */

export function DashboardSection({ onEnglish }: { onEnglish?: () => void } = {}) {
  const learning = useLearningState();
  const nextEnglish = nextLearningTask(learning.state);
  const [now, setNow] = useState(new Date());
  const [subjects] = useSubjects();
  const [sat] = useSAT();
  const [ielts] = useIELTS();
  const [planner] = usePlanner();
  const [profile] = useLocalState<OperatorProfile>(KEYS.profile, DEFAULT_PROFILE);
  const [projects] = useLocalState<PersonalProject[]>(KEYS.projects, []);
  const [focusLog] = useFocusLog();
  const [vocab] = useVocab();

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const date = now.toLocaleDateString("en-GB", {
    weekday: "long", day: "2-digit", month: "long", year: "numeric",
  });
  const time = now.toLocaleTimeString("en-GB", { hour12: false });
  const week = Math.ceil(((+now - +new Date(now.getFullYear(), 0, 1)) / 86400000 + 1) / 7);

  const agg = aggregate(subjects);
  const daily = dailyTaskSnapshot(planner);
  const tracked = projectSnapshot(projects, profile.targetYear || 2029);
  const todayPlanned = daily.tasks;
  const todayDone = daily.done;
  const todayPct = daily.pct;
  const todayMinutes = daily.minutes;
  const todayDoneMinutes = daily.doneMinutes;

  const satPct = sat.target > 0 ? Math.min(100, Math.round((sat.current / sat.target) * 100)) : 0;
  const ieltsPct = ielts.target > 0 ? Math.min(100, Math.round((ielts.current / ielts.target) * 100)) : 0;

  const activeMission = planner.find((t) => !t.done);
  // Streak: count consecutive past days that had any completed focus session
  const streak = (() => {
    const days = new Set(
      focusLog.filter((f) => f.completed).map((f) => new Date(f.startedAt).toDateString()),
    );
    let s = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date(); d.setDate(d.getDate() - i);
      if (days.has(d.toDateString())) s++; else break;
    }
    return s;
  })();

  // Remaining hours/lectures today
  const remMinToday = todayPlanned.filter((t) => !t.done).reduce((a, t) => a + t.duration, 0);
  const remLecturesToday = todayPlanned.filter((t) => !t.done).length;


  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <section aria-label="English learning status" className="min-w-0 space-y-4 border-b border-border pb-5 lg:col-span-12">
        <h2 className="text-xl text-neon-blue">English Learning Status</h2>
        <LearningOverview learning={learning} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-sm">{nextEnglish.title}</p><p className="mt-1 text-xs text-muted-foreground">{nextEnglish.reason}</p></div>
          <Button variant="outline" onClick={onEnglish}><BookOpen />Open English Academy</Button>
        </div>
      </section>
      <div className="lg:col-span-12"><OperationsHud /></div>
      <Panel className="lg:col-span-8" tag="STATUS // ONLINE" title="Operator Briefing">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[10px] tracking-[0.5em] text-neon-pink">WELCOME BACK, OPERATOR</div>
            <h2 className="mt-1 text-5xl font-black neon-text" style={{ fontFamily: "var(--font-display)" }}>
              OMAR
            </h2>
            <div className="mt-1 text-xs tracking-[0.25em] text-foreground/70">
              OPERATOR OMAR // BABIL, IRAQ // SCIENTIFIC TRACK -&gt; TARGET {profile.targetYear}
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono text-3xl neon-text-blue">{time}</div>
            <div className="text-[11px] tracking-[0.25em] text-muted-foreground">{date} · WEEK {week}</div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          <Stat label="Lectures Done" value={agg.done} unit={`/ ${agg.total}`} />
          <Stat label="Today Tasks" value={`${todayDone}/${todayPlanned.length}`} accent="pink" />
          <Stat label={`${profile.targetYear} Projects`} value={`${tracked.done}/${tracked.total}`} accent="blue" />
          <Stat label="SAT" value={sat.current || "—"} unit={`/ ${sat.target}`} />
          <Stat label="IELTS" value={ielts.current || "—"} unit={`/ ${ielts.target}`} accent="blue" />
        </div>

        <div className="mt-6 space-y-3">
          {[
            { l: "Curriculum Progress", v: agg.pct, a: "violet" as const },
            { l: "Today's Plan", v: todayPct, a: "pink" as const },
            { l: `${profile.targetYear} Projects`, v: tracked.pct, a: "blue" as const },
            { l: "SAT Progress", v: satPct, a: "blue" as const },
            { l: "IELTS Progress", v: ieltsPct, a: "rainbow" as const },
          ].map((p) => (
            <div key={p.l}>
              <div className="mb-1 flex justify-between text-[10px] tracking-[0.25em] text-muted-foreground">
                <span>{p.l}</span>
                <span className="neon-text font-mono">{p.v}%</span>
              </div>
              <NeonBar value={p.v} accent={p.a} />
            </div>
          ))}
        </div>
      </Panel>

      <Panel className="lg:col-span-4" tag="T-MINUS" title="Mission Countdowns" accent="pink">
        <div className="space-y-2">
          <ExamCountdowns />
        </div>
      </Panel>

      <Panel className="lg:col-span-6" tag="ACTIVE" title="Today's Plan">
        {todayPlanned.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No tasks planned for today. Open <span className="neon-text">Study Center</span> to add some.
          </p>
        ) : (
          <ul className="space-y-2">
            {todayPlanned.slice(0, 6).map((t) => {
              const subj = subjects.find((s) => s.id === t.subjectId)?.name ?? "—";
              return (
                <li key={t.id}
                  className={`flex items-center gap-3 rounded-sm border px-3 py-2 transition-all ${
                    t.done ? "border-violet-neon/15 bg-violet-neon/5 opacity-60"
                           : "border-violet-neon/30 bg-obsidian/40 hover:border-violet-neon hover:-translate-y-0.5"
                  }`}>
                  <span className="rounded-sm px-2 py-0.5 text-[9px] tracking-[0.25em]"
                    style={{
                      background: t.priority === "high" ? "var(--neon-pink)"
                                : t.priority === "medium" ? "var(--violet-deep)"
                                : "var(--hud)",
                      color: "var(--obsidian)", fontFamily: "var(--font-display)",
                    }}>
                    {t.priority.toUpperCase()}
                  </span>
                  <span className={`flex-1 text-sm ${t.done ? "line-through" : ""}`}>
                    <span className="text-violet-neon">{subj}</span> · {t.lecture}
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">{t.duration}m</span>
                  {t.done ? <CheckCircle2 className="h-4 w-4 text-violet-neon" />
                          : <Crosshair className="h-4 w-4 text-neon-pink" />}
                </li>
              );
            })}
          </ul>
        )}
        <div className="mt-3 flex justify-between text-[10px] tracking-[0.3em] text-muted-foreground">
          <span>PLANNED · {todayMinutes}m</span>
          <span className="neon-text">DONE · {todayDoneMinutes}m</span>
        </div>
      </Panel>

      <Panel className="lg:col-span-6" tag="VITALS" title="Operator Profile" accent="blue">
        <ProfileEditor />
      </Panel>

      <Panel className="lg:col-span-12" tag="COMMAND BAR" title="Live Operator Telemetry" accent="pink">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <MiniCard label="ACTIVE MISSION" value={activeMission?.lecture ?? "—"}
            sub={activeMission ? `${activeMission.status.replaceAll("_", " ")}` : "Open Missions to define one"} />
          <MiniCard label="STREAK" value={`${streak}d`} sub="Consecutive focus days" accent="pink" />
          <MiniCard label="REMAINING TODAY"
            value={`${Math.floor(remMinToday / 60)}h ${remMinToday % 60}m`}
            sub={`${remLecturesToday} lectures left`} accent="blue" />
          <MiniCard label="ENGLISH GOAL"
            value={`IELTS ${ielts.target}`}
            sub={`Current ${ielts.current || "—"} · ${ieltsPct}%`} />
          <MiniCard label="SCHOLARSHIP GOAL"
            value={`SAT ${sat.target}`}
            sub={`Current ${sat.current || "—"} · ${satPct}%`} accent="pink" />

        </div>
        <div className="mt-3 text-[10px] tracking-[0.3em] text-muted-foreground">
          VOCAB VAULT · {vocab.length} WORDS &nbsp;·&nbsp; FOCUS SESSIONS · {focusLog.filter((f) => f.completed).length}
        </div>
      </Panel>
    </div>
  );
}

function MiniCard({ label, value, sub, accent = "violet" }: {
  label: string; value: React.ReactNode; sub?: string;
  accent?: "violet" | "pink" | "blue";
}) {
  const cls = accent === "pink" ? "neon-text-pink" : accent === "blue" ? "neon-text-blue" : "neon-text";
  return (
    <motion.div whileHover={{ y: -3, scale: 1.02 }}
      className="cursor-default rounded-sm border border-violet-neon/20 bg-obsidian/40 p-3 transition-colors hover:border-violet-neon/70">
      <div className="text-[10px] tracking-[0.3em] text-muted-foreground">{label}</div>
      <div className={`mt-1 truncate font-mono text-lg ${cls}`} title={typeof value === "string" ? value : undefined}>{value}</div>
      {sub && <div className="mt-0.5 text-[10px] text-muted-foreground">{sub}</div>}
    </motion.div>
  );
}

/* ============================================================
   MISSIONS — editable
   ============================================================ */

export function MissionsSection() { return <AcademicTasks />; }
export function StudySection() { return <HierarchicalStudy />; }

function Field({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <label className="rounded-sm border border-violet-neon/15 bg-obsidian/40 p-2 text-center transition-colors hover:border-violet-neon/40">
      <div>{label}</div>
      <input
        type="number" min={0} value={value}
        onChange={(e) => onChange(Math.max(0, parseInt(e.target.value || "0", 10)))}
        className="mt-1 w-full bg-transparent text-center font-mono text-base neon-text outline-none"
      />
    </label>
  );
}

/* ============================================================
   PLANNER — daily / weekly with real remaining hours
   ============================================================ */

function Tile({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: React.ReactNode; sub: string }) {
  return (
    <div className="rounded-sm border border-violet-neon/20 bg-obsidian/40 p-3 transition-all hover:border-violet-neon hover:-translate-y-0.5">
      <div className="flex items-center gap-2 text-[10px] tracking-[0.3em] text-muted-foreground">{icon}{label}</div>
      <div className="mt-1 font-mono text-2xl neon-text">{value}</div>
      <div className="text-[10px] text-muted-foreground">{sub}</div>
    </div>
  );
}

/* ============================================================
   POMODORO
   ============================================================ */

export function FocusSection() {
  const [mode, setMode] = useState<"50/10" | "90/20">("50/10");
  const [phase, setPhase] = useState<"work" | "break">("work");
  const [running, setRunning] = useState(false);
  const [log, setLog] = useFocusLog();
  const [profile] = useLocalState<OperatorProfile>(KEYS.profile, DEFAULT_PROFILE);
  const [justFinished, setJustFinished] = useState(false);

  const config = mode === "50/10" ? { work: 50, brk: 10 } : { work: 90, brk: 20 };
  const initial = (phase === "work" ? config.work : config.brk) * 60;
  const [remaining, setRemaining] = useState(initial);
  const tickRef = useRef<number | null>(null);
  const startRef = useRef<number>(Date.now());

  useEffect(() => {
    setRemaining((phase === "work" ? config.work : config.brk) * 60);
  }, [mode, phase, config.work, config.brk]);

  useEffect(() => {
    if (running) startRef.current = Date.now();
    if (!running) return;
    tickRef.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setPhase((p) => {
            if (p === "work") {
              setLog((arr) => [
                { id: uid(), startedAt: startRef.current, durationMin: config.work, mode, completed: true },
                ...arr,
              ].slice(0, 200));
              setJustFinished(true);
              setTimeout(() => setJustFinished(false), 1600);
            }
            return p === "work" ? "break" : "work";
          });
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => { if (tickRef.current) clearInterval(tickRef.current); };
  }, [running, setLog, mode, config.work]);

  const m = String(Math.floor(remaining / 60)).padStart(2, "0");
  const s = String(remaining % 60).padStart(2, "0");
  const pct = 1 - remaining / initial;
  const R = 110;
  const C = 2 * Math.PI * R;

  // Real stats from log
  const completed = log.filter((l) => l.completed);
  const today = new Date().toDateString();
  const todayMin = completed.filter((l) => new Date(l.startedAt).toDateString() === today).reduce((a, l) => a + l.durationMin, 0);
  const weekMin = completed.filter((l) => Date.now() - l.startedAt < 7 * 86400000).reduce((a, l) => a + l.durationMin, 0);
  const focusScore = profile.dailyStudyHours > 0 ? Math.min(100, Math.round((todayMin / (profile.dailyStudyHours * 60)) * 100)) : 0;

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Panel className="lg:col-span-2" tag="LOCKDOWN" title="Focus Mode Engine" accent="pink">
        <div className="relative flex flex-col items-center py-6">
          <div className="text-[10px] tracking-[0.5em] text-muted-foreground">
            {phase === "work" ? "DEEP WORK" : "RECOVERY"} · {mode}
          </div>
          <div className="relative my-6 h-72 w-72">
            <svg className="absolute inset-0 -rotate-90" viewBox="0 0 240 240">
              <circle cx="120" cy="120" r={R} stroke="oklch(0.65 0.28 305 / 0.15)" strokeWidth="4" fill="none" />
              <circle cx="120" cy="120" r={R} stroke="url(#grad)" strokeWidth="4" fill="none"
                strokeDasharray={C} strokeDashoffset={C * (1 - pct)} strokeLinecap="round"
                style={{ filter: "drop-shadow(0 0 12px var(--violet-neon))", transition: "stroke-dashoffset 1s linear" }} />
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--violet-neon)" />
                  <stop offset="100%" stopColor="var(--neon-pink)" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="font-mono text-6xl neon-text" style={{ fontFamily: "var(--font-display)" }}>{m}:{s}</div>
              <div className="mt-2 text-[10px] tracking-[0.5em] text-muted-foreground">
                {Math.round(pct * 100)}% COMPLETE
              </div>
            </div>
            <AnimatePresence>
              {justFinished && (
                <motion.div initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center">
                  <div className="rounded-sm border border-violet-neon bg-obsidian/80 px-6 py-3 text-sm font-bold tracking-[0.4em] neon-text">
                    SESSION LOGGED ✓
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setRunning((r) => !r)} className="btn-hud">
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {running ? "Pause" : "Engage"}
            </button>
            <button onClick={() => { setRunning(false); setRemaining(initial); }} className="btn-hud">
              <RotateCcw className="h-4 w-4" /> Reset
            </button>
            <button onClick={() => setMode(mode === "50/10" ? "90/20" : "50/10")} className="btn-hud">
              <Zap className="h-4 w-4" /> {mode}
            </button>
          </div>
        </div>
      </Panel>

      <Panel tag="LOGS" title="Focus Statistics">
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Sessions" value={completed.length} />
          <Stat label="Focus Score" value={`${focusScore}%`} accent="pink" />
          <Stat label="Today" value={`${Math.floor(todayMin/60)}h ${todayMin%60}m`} accent="blue" />
          <Stat label="This Week" value={`${Math.floor(weekMin/60)}h ${weekMin%60}m`} />
        </div>
        <div className="mt-4">
          <div className="mb-1 text-[10px] tracking-[0.3em] text-muted-foreground">DAILY TARGET · {profile.dailyStudyHours}H</div>
          <NeonBar value={focusScore} accent="pink" />
        </div>
        <div className="mt-4 max-h-56 overflow-y-auto rounded-sm border border-violet-neon/15 bg-obsidian/40 p-2">
          {completed.length === 0 ? (
            <p className="text-xs text-muted-foreground">No sessions logged yet — engage a Pomodoro to start your streak.</p>
          ) : (
            <ul className="space-y-1 text-xs">
              {completed.slice(0, 20).map((l) => (
                <li key={l.id} className="flex justify-between font-mono">
                  <span className="text-muted-foreground">{new Date(l.startedAt).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                  <span className="neon-text">{l.durationMin}m · {l.mode}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button onClick={() => setLog([])} className="btn-hud mt-3 w-full justify-center">
          <RotateCcw className="h-4 w-4" /> Clear history
        </button>
      </Panel>
    </div>
  );
}

/* ============================================================
   ENGLISH — editable SAT/IELTS
   ============================================================ */

export function EnglishSection() {
  const [sat, setSat] = useSAT();
  const [ielts, setIelts] = useIELTS();

  const satPct = sat.target > 0 ? Math.min(100, Math.round((sat.current / sat.target) * 100)) : 0;
  const ieltsPct = ielts.target > 0 ? Math.min(100, Math.round((ielts.current / ielts.target) * 100)) : 0;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="min-w-0 lg:col-span-2"><EnglishAcademy /></div>
      <Panel tag="READINESS" title="IELTS Tracker" accent="violet">
        <div className="grid grid-cols-2 gap-3">
          <NumberBox label="CURRENT BAND" step={0.5} min={0} max={9} value={ielts.current}
            onChange={(v) => setIelts({ ...ielts, current: v })} />
          <NumberBox label="TARGET BAND"  step={0.5} min={0} max={9} value={ielts.target}
            onChange={(v) => setIelts({ ...ielts, target: v })} />
        </div>
        <div className="mt-4 flex items-baseline justify-between text-[10px] tracking-[0.3em] text-muted-foreground">
          <span>PROGRESS TO TARGET</span>
          <span className="neon-text font-mono">{ieltsPct}%</span>
        </div>
        <div className="mt-1"><NeonBar value={ieltsPct} accent="violet" /></div>
      </Panel>

      <Panel tag="READINESS" title="SAT Tracker" accent="pink">
        <div className="grid grid-cols-2 gap-3">
          <NumberBox label="CURRENT SCORE" step={10} min={400} max={1600} value={sat.current}
            onChange={(v) => setSat({ ...sat, current: v })} />
          <NumberBox label="TARGET SCORE"  step={10} min={400} max={1600} value={sat.target}
            onChange={(v) => setSat({ ...sat, target: v })} />
        </div>
        <div className="mt-4 flex items-baseline justify-between text-[10px] tracking-[0.3em] text-muted-foreground">
          <span>PROGRESS TO TARGET</span>
          <span className="neon-text-pink font-mono">{satPct}%</span>
        </div>
        <div className="mt-1"><NeonBar value={satPct} accent="pink" /></div>
      </Panel>

    </div>
  );
}

function VocabVault() {
  const [vocab, setVocab] = useVocab();
  const [word, setWord] = useState("");
  const [meaning, setMeaning] = useState("");

  const add = () => {
    if (!word.trim()) return;
    setVocab((v) => [{ id: uid(), word: word.trim(), meaning: meaning.trim(), addedAt: Date.now() }, ...v]);
    setWord(""); setMeaning("");
  };
  const remove = (id: string) => setVocab((v) => v.filter((x) => x.id !== id));

  const today = new Date().toDateString();
  const todayCount = vocab.filter((v) => new Date(v.addedAt).toDateString() === today).length;
  const weekCount = vocab.filter((v) => Date.now() - v.addedAt < 7 * 86400000).length;

  return (
    <>
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Total Words" value={vocab.length} />
        <Stat label="Today" value={todayCount} accent="pink" />
        <Stat label="This Week" value={weekCount} accent="blue" />
      </div>
      <div className="mt-4 grid gap-2 md:grid-cols-[1fr_2fr_auto]">
        <input value={word} onChange={(e) => setWord(e.target.value)} placeholder="word"
          className="rounded-sm border border-violet-neon/30 bg-obsidian/60 px-3 py-2 text-sm outline-none focus:border-violet-neon" />
        <input value={meaning} onChange={(e) => setMeaning(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="meaning / synonym"
          className="rounded-sm border border-violet-neon/30 bg-obsidian/60 px-3 py-2 text-sm outline-none focus:border-violet-neon" />
        <button onClick={add} className="btn-hud"><Plus className="h-4 w-4" /> Add</button>
      </div>
      <div className="mt-3 max-h-64 overflow-y-auto rounded-sm border border-violet-neon/15 bg-obsidian/40 p-2">
        {vocab.length === 0 ? (
          <p className="text-xs text-muted-foreground">No words yet. Add real vocabulary as you encounter it.</p>
        ) : (
          <ul className="space-y-1">
            {vocab.slice(0, 60).map((v) => (
              <li key={v.id} className="flex items-center gap-2 rounded-sm border border-violet-neon/15 px-2 py-1 text-xs transition-colors hover:border-violet-neon/40">
                <span className="font-mono neon-text">{v.word}</span>
                <span className="flex-1 truncate text-muted-foreground">— {v.meaning || "—"}</span>
                <button onClick={() => remove(v.id)} className="text-muted-foreground hover:text-neon-pink"><Trash2 className="h-3 w-3" /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function PracticeMatrix() {
  const skills = ["Reading", "Listening", "Writing", "Speaking", "Grammar", "Vocabulary"];
  const [scores, setScores] = useLocalState<Record<string, number>>("violet.english.skills.v1",
    Object.fromEntries(skills.map((s) => [s, 0])) as Record<string, number>);
  const avg = Math.round(skills.reduce((a, s) => a + (scores[s] ?? 0), 0) / skills.length);
  return (
    <>
      <div className="mb-3 flex justify-between text-[10px] tracking-[0.3em] text-muted-foreground">
        <span>SUB-SKILL SELF-RATING</span>
        <span className="neon-text font-mono">AVG {avg}%</span>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {skills.map((sk) => (
          <div key={sk} className="rounded-sm border border-violet-neon/15 bg-obsidian/40 p-3 transition-colors hover:border-violet-neon/40">
            <div className="mb-1 flex justify-between text-xs">
              <span>{sk}</span>
              <span className="font-mono neon-text">{scores[sk] ?? 0}%</span>
            </div>
            <input type="range" min={0} max={100} step={5} value={scores[sk] ?? 0}
              onChange={(e) => setScores({ ...scores, [sk]: parseInt(e.target.value, 10) })}
              className="w-full accent-[var(--violet-neon)]" />
            <div className="mt-1"><NeonBar value={scores[sk] ?? 0} height={4} accent="violet" /></div>
          </div>
        ))}
      </div>
    </>
  );
}

function NumberBox({
  label, value, onChange, step = 1, min = 0, max = 9999,
}: {
  label: string; value: number; onChange: (n: number) => void;
  step?: number; min?: number; max?: number;
}) {
  return (
    <label className="block rounded-sm border border-violet-neon/20 bg-obsidian/40 p-3 transition-colors hover:border-violet-neon/60">
      <div className="text-[10px] tracking-[0.3em] text-muted-foreground">{label}</div>
      <input
        type="number" step={step} min={min} max={max} value={value}
        onChange={(e) => onChange(Math.max(min, Math.min(max, parseFloat(e.target.value || "0"))))}
        className="mt-1 w-full bg-transparent font-mono text-3xl neon-text outline-none"
      />
    </label>
  );
}

/* ============================================================
   SCHOLARSHIP — readiness derived from real SAT/IELTS
   ============================================================ */

const UNIS: { name: string; region: "USA" | "UK" | "Canada" | "Germany"; color: string; satTarget: number; ieltsTarget: number; deadline: string }[] = [
  { name: "Harvard",     region: "USA",     color: "#A41E22", satTarget: 1550, ieltsTarget: 7.5, deadline: "2026-11-01" },
  { name: "MIT",         region: "USA",     color: "#8A8B8C", satTarget: 1560, ieltsTarget: 7.0, deadline: "2026-11-01" },
  { name: "Stanford",    region: "USA",     color: "#8C1515", satTarget: 1540, ieltsTarget: 7.5, deadline: "2026-11-01" },
  { name: "Yale",        region: "USA",     color: "#00356B", satTarget: 1530, ieltsTarget: 7.0, deadline: "2026-11-01" },
  { name: "Princeton",   region: "USA",     color: "#E77500", satTarget: 1540, ieltsTarget: 7.0, deadline: "2026-11-01" },
  { name: "Oxford",      region: "UK",      color: "#002147", satTarget: 1480, ieltsTarget: 7.5, deadline: "2026-10-15" },
  { name: "Cambridge",   region: "UK",      color: "#A3C1AD", satTarget: 1480, ieltsTarget: 7.5, deadline: "2026-10-15" },
  { name: "Imperial",    region: "UK",      color: "#003E74", satTarget: 1450, ieltsTarget: 7.0, deadline: "2027-01-30" },
  { name: "Toronto",     region: "Canada",  color: "#003A79", satTarget: 1400, ieltsTarget: 6.5, deadline: "2027-01-15" },
  { name: "McGill",      region: "Canada",  color: "#ED1B2F", satTarget: 1400, ieltsTarget: 6.5, deadline: "2027-01-15" },
  { name: "TU Munich",   region: "Germany", color: "#3070B3", satTarget: 1300, ieltsTarget: 6.5, deadline: "2027-07-15" },
  { name: "Heidelberg",  region: "Germany", color: "#9B2335", satTarget: 1300, ieltsTarget: 6.5, deadline: "2027-04-15" },
];

export function ScholarshipSection() {
  const [sat] = useSAT();
  const [ielts] = useIELTS();
  const [region, setRegion] = useState<"All" | "USA" | "UK" | "Canada" | "Germany">("All");

  const list = region === "All" ? UNIS : UNIS.filter((u) => u.region === region);
  const regions: ("All" | "USA" | "UK" | "Canada" | "Germany")[] = ["All", "USA", "UK", "Canada", "Germany"];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {regions.map((r) => (
          <button key={r} onClick={() => setRegion(r)}
            className={`btn-hud ${region === r ? "neon-border" : ""}`}>
            {r}
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((u) => {
          const satPct = Math.min(100, Math.round((sat.current / u.satTarget) * 100));
          const ieltsPct = Math.min(100, Math.round((ielts.current / u.ieltsTarget) * 100));
          const ready = Math.round((satPct + ieltsPct) / 2);
          const days = Math.max(0, Math.ceil((new Date(u.deadline).getTime() - Date.now()) / 86400000));
          return (
            <Panel key={u.name} tag={`${u.region} · TARGET`} title={u.name} accent="violet">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-sm border border-violet-neon/40 font-display text-xl font-black"
                  style={{ background: `linear-gradient(135deg, ${u.color}, var(--obsidian))`,
                           boxShadow: `0 0 20px ${u.color}66`, fontFamily: "var(--font-display)" }}>
                  {u.name[0]}
                </div>
                <div>
                  <div className="text-[10px] tracking-[0.3em] text-muted-foreground">READINESS</div>
                  <div className="font-mono text-3xl neon-text">{ready}%</div>
                </div>
                <div className="ml-auto text-right">
                  <div className="text-[10px] tracking-[0.3em] text-muted-foreground">DEADLINE</div>
                  <div className="font-mono text-sm neon-text-pink">{u.deadline}</div>
                  <div className="text-[10px] text-muted-foreground">{days}d remaining</div>
                </div>
              </div>
              <div className="mt-3"><NeonBar value={ready} accent="rainbow" /></div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <Mini label="SAT" val={sat.current} target={u.satTarget} />
                <Mini label="IELTS" val={ielts.current} target={u.ieltsTarget} />
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}

function Mini({ label, val, target }: { label: string; val: number; target: number }) {
  const pct = target > 0 ? Math.min(100, Math.round((val / target) * 100)) : 0;
  return (
    <div className="rounded-sm border border-violet-neon/15 bg-obsidian/40 p-2 transition-colors hover:border-violet-neon/40">
      <div className="flex justify-between text-[10px] tracking-[0.3em] text-muted-foreground">
        <span>{label}</span><span className="neon-text">{val || "—"} / {target}</span>
      </div>
      <div className="mt-1"><NeonBar value={pct} height={4} /></div>
    </div>
  );
}

/* ============================================================
   CV / PROJECTS / GYM / BODY — unchanged structural panels
   ============================================================ */

export function CVSection() {
  const cards = [
    { tag: "PROJECTS", n: 0 }, { tag: "CERTIFICATES", n: 0 },
    { tag: "VOLUNTEERING", n: 0 }, { tag: "LEADERSHIP", n: 0 },
    { tag: "COMPETITIONS", n: 0 }, { tag: "AWARDS", n: 0 },
  ];
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Panel className="lg:col-span-1" tag="DOSSIER" title="Operator Profile" accent="violet">
        <div className="text-center">
          <div className="mx-auto h-24 w-24 rounded-full border border-violet-neon/40 bg-gradient-to-br from-violet-deep to-obsidian"
            style={{ boxShadow: "0 0 30px var(--violet-neon)" }} />
          <div className="mt-3 font-display text-2xl neon-text">OMAR</div>
          <div className="text-xs tracking-[0.3em] text-muted-foreground">CLASS OF 2027 · IRAQ</div>
        </div>
        <div className="mt-4 space-y-1 text-xs">
          <div className="flex justify-between"><span className="opacity-60">Track</span><span>Scientific</span></div>
        </div>
      </Panel>
      <div className="grid gap-3 md:col-span-2 md:grid-cols-3">
        {cards.map((c) => (
          <Panel key={c.tag} tag={c.tag} title={`${c.n} entries`} accent="pink">
            <div className="font-mono text-5xl neon-text-pink">{c.n}</div>
            <div className="mt-2 text-xs text-muted-foreground">Add entries as you achieve them.</div>
          </Panel>
        ))}
      </div>
    </div>
  );
}

const projectInput = "min-w-0 w-full rounded-sm border border-violet-neon/30 bg-obsidian/60 px-3 py-2 text-sm outline-none focus:border-violet-neon";

export function ProjectsSection() {
  const [profile] = useLocalState<OperatorProfile>(KEYS.profile, DEFAULT_PROFILE);
  const [projects, setProjects] = useLocalState<PersonalProject[]>(KEYS.projects, []);
  const year = profile.targetYear || 2029;
  const tracked = projectSnapshot(projects, year);
  const [title, setTitle] = useState("");
  const [milestone, setMilestone] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [impact, setImpact] = useState("");
  const [error, setError] = useState("");
  const setStatus = (id: string, status: ProjectStatus) => {
    setProjects((list) => list.map((project) => project.id === id ? { ...project, status } : project));
  };

  return (
    <div className="space-y-4">
      <Panel tag={`${year} TRACKER`} title="Personal Projects" accent="blue">
        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Tracked" value={tracked.total} accent="blue" />
          <Stat label="Completed" value={tracked.done} />
          <Stat label="Open" value={tracked.open} accent="pink" />
          <Stat label="Progress" value={`${tracked.pct}%`} />
        </div>
        <NeonBar value={tracked.pct} accent="blue" />
        <form
          className="mt-4 grid gap-3 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!title.trim()) { setError("Enter a project title."); return; }
            setProjects((list) => [{
              id: uid(),
              title: title.trim(),
              milestone: milestone.trim(),
              dueDate,
              impact: impact.trim(),
              status: "not_started",
              targetYear: year,
              createdAt: Date.now(),
            }, ...list]);
            setTitle(""); setMilestone(""); setDueDate(""); setImpact(""); setError("");
          }}
        >
          <label className="space-y-1 text-xs text-muted-foreground">Project title<input required aria-label="Project title" className={projectInput} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <label className="space-y-1 text-xs text-muted-foreground">Milestone<input aria-label="Project milestone" className={projectInput} value={milestone} onChange={(e) => setMilestone(e.target.value)} /></label>
          <label className="space-y-1 text-xs text-muted-foreground">Due date<input type="date" aria-label="Project due date" className={projectInput} value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></label>
          <label className="space-y-1 text-xs text-muted-foreground">Impact<input aria-label="Project impact" className={projectInput} value={impact} onChange={(e) => setImpact(e.target.value)} /></label>
          <p role="alert" className="text-xs text-neon-pink">{error}</p>
          <Button type="submit" variant="ghost" className="btn-hud"><Plus /> Add {year} project</Button>
        </form>
      </Panel>
      {tracked.projects.length === 0 ? (
        <Panel tag="EMPTY" title={`No ${year} projects yet`}>
          <p className="text-sm text-muted-foreground">Add a project to move the {year} ring on the command center.</p>
        </Panel>
      ) : tracked.projects.map((project) => (
        <Panel key={project.id} tag={project.status.replaceAll("_", " ").toUpperCase()} title={project.title} accent="pink">
          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">{project.milestone || "No milestone yet"}{project.dueDate ? ` · due ${project.dueDate}` : ""}</p>
            {project.impact && <p>{project.impact}</p>}
            <label className="block space-y-1 text-xs text-muted-foreground">
              Status for {project.title}
              <select aria-label={`Status for ${project.title}`} className={projectInput} value={project.status} onChange={(e) => setStatus(project.id, e.target.value as ProjectStatus)}>
                <option value="not_started">Not started</option>
                <option value="in_progress">In progress</option>
                <option value="completed">Completed</option>
              </select>
            </label>
            <Button variant="ghost" className="btn-hud" aria-label={`Delete project ${project.title}`} onClick={() => setProjects((list) => list.filter((item) => item.id !== project.id))}><Trash2 /> Delete</Button>
          </div>
        </Panel>
      ))}
    </div>
  );
}

export function DailyTasksSection() {
  return <AcademicTasks mode="study" initialFilter="today" />;
}

export function GymSection() {
  const days = [
    { d: "PUSH", ex: ["Bench Press", "Overhead Press", "Incline DB"] },
    { d: "PULL", ex: ["Deadlift", "Pull-ups", "Row"] },
    { d: "LEGS", ex: ["Squat", "Romanian Deadlift", "Leg Press"] },
  ];
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Panel className="lg:col-span-2" tag="PROGRAM" title="Push · Pull · Legs">
        <div className="grid gap-3 md:grid-cols-3">
          {days.map((d) => (
            <div key={d.d} className="rounded-sm border border-violet-neon/20 bg-obsidian/40 p-3 transition-all hover:border-violet-neon hover:-translate-y-0.5">
              <div className="mb-2 flex items-center gap-2 text-[10px] tracking-[0.4em] neon-text">
                <Flame className="h-3.5 w-3.5" /> {d.d}
              </div>
              <ul className="space-y-1.5 text-xs">
                {d.ex.map((e) => <li key={e} className="font-mono">{e}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </Panel>
      <Panel tag="LOG" title="Track Sessions" accent="pink">
        <p className="text-xs text-muted-foreground">
          Log your real sets, reps and weights here. (Workout logger persistence coming next.)
        </p>
      </Panel>
    </div>
  );
}

export function BodySection() {
  const [weights, setWeights] = useLocalState<number[]>("violet.body.weights", [56]);
  const [draft, setDraft] = useState("");
  const max = 70, min = 50;
  const points = weights
    .map((w, i) => `${(i / Math.max(1, weights.length - 1)) * 100},${100 - ((w - min) / (max - min)) * 100}`)
    .join(" ");
  const current = weights[weights.length - 1] ?? 0;

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Panel className="lg:col-span-2" tag="EVOLUTION" title="Weight Timeline">
        <div className="relative h-64">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <defs>
              <linearGradient id="wgrad" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--violet-neon)" stopOpacity="0.7" />
                <stop offset="100%" stopColor="var(--violet-neon)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polyline points={`0,100 ${points} 100,100`} fill="url(#wgrad)" />
            <polyline points={points} fill="none" stroke="var(--violet-neon)" strokeWidth="1"
              style={{ filter: "drop-shadow(0 0 4px var(--violet-neon))" }} vectorEffect="non-scaling-stroke" />
            <line x1="0" y1={100 - ((70 - min) / (max - min)) * 100} x2="100"
              y2={100 - ((70 - min) / (max - min)) * 100}
              stroke="var(--neon-pink)" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="absolute right-2 top-2 text-[10px] tracking-[0.3em] text-neon-pink">TARGET 70 KG ↑</div>
        </div>
        <div className="mt-3 flex gap-2">
          <input value={draft} onChange={(e) => setDraft(e.target.value)}
            placeholder="New weight (kg)"
            className="flex-1 rounded-sm border border-violet-neon/30 bg-obsidian/60 px-3 py-2 text-sm outline-none focus:border-violet-neon" />
          <button onClick={() => {
            const n = parseFloat(draft);
            if (!isFinite(n) || n <= 0) return;
            setWeights((w) => [...w, n]);
            setDraft("");
          }} className="btn-hud"><Plus className="h-4 w-4" /> Log</button>
          <button onClick={() => setWeights((w) => w.slice(0, -1))} className="btn-hud" disabled={weights.length <= 1}>
            <Minus className="h-4 w-4" />
          </button>
        </div>
      </Panel>
      <div className="space-y-4">
        <Panel tag="NOW" title="Current Body" accent="blue">
          <Stat label="Weight" value={current.toFixed(1)} unit="kg" />
          <div className="mt-3"><Stat label="Height" value="173" unit="cm" accent="blue" /></div>
          <div className="mt-3"><Stat label="BMI" value={(current / Math.pow(1.73, 2)).toFixed(1)} accent="pink" /></div>
        </Panel>
        <Panel tag="GOAL" title="Target" accent="pink">
          <Stat label="Target" value="70" unit="kg" accent="pink" />
          <div className="mt-3"><Stat label="Gap" value={(70 - current).toFixed(1)} unit="kg" /></div>
        </Panel>
      </div>
    </div>
  );
}

/* ============================================================
   WORLD CUP — REAL fixtures only
   ============================================================ */

/**
 * Confirmed FIFA World Cup 2026™ key fixtures.
 * Times are stored in UTC; the UI converts to Iraq time (UTC+3).
 * Source: FIFA tournament schedule.
 * Group draws happen later — only opening, key knockouts and final
 * are confirmed without the team draw.
 */
const WC_FIXTURES: { dateUTC: string; h: string; a: string; stage: string; venue: string }[] = [
  { dateUTC: "2026-06-11T20:00:00Z", h: "Mexico",  a: "TBD", stage: "OPENING MATCH",    venue: "Estadio Azteca, Mexico City" },
  { dateUTC: "2026-06-12T20:00:00Z", h: "Canada",  a: "TBD", stage: "GROUP STAGE",      venue: "BMO Field, Toronto" },
  { dateUTC: "2026-06-12T23:00:00Z", h: "USA",     a: "TBD", stage: "GROUP STAGE",      venue: "SoFi Stadium, Los Angeles" },
  { dateUTC: "2026-07-04T20:00:00Z", h: "TBD",     a: "TBD", stage: "ROUND OF 16",      venue: "Mercedes-Benz Stadium, Atlanta" },
  { dateUTC: "2026-07-09T20:00:00Z", h: "TBD",     a: "TBD", stage: "QUARTER-FINAL",    venue: "Levi's Stadium, San Francisco" },
  { dateUTC: "2026-07-14T20:00:00Z", h: "TBD",     a: "TBD", stage: "SEMI-FINAL",       venue: "AT&T Stadium, Dallas" },
  { dateUTC: "2026-07-18T20:00:00Z", h: "TBD",     a: "TBD", stage: "THIRD-PLACE",      venue: "Hard Rock Stadium, Miami" },
  { dateUTC: "2026-07-19T19:00:00Z", h: "TBD",     a: "TBD", stage: "FINAL",            venue: "MetLife Stadium, New Jersey" },
];

export function WorldCupSection() {
  const now = Date.now();
  const upcoming = WC_FIXTURES.filter((m) => new Date(m.dateUTC).getTime() > now);
  const next = upcoming[0] ?? WC_FIXTURES[WC_FIXTURES.length - 1];
  const nextCd = useCountdown(next.dateUTC);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Panel className="lg:col-span-2" tag={`NEXT KICKOFF · ${next.stage}`}
        title={`${next.h}  vs  ${next.a}`} accent="pink">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[10px] tracking-[0.3em] text-muted-foreground">
              {next.venue} · IRAQ TIME (UTC+3)
            </div>
            <div className="mt-2 font-mono text-4xl neon-text">
              {nextCd.d}<span className="text-base opacity-60">d </span>
              {String(nextCd.h).padStart(2, "0")}<span className="text-base opacity-60">h </span>
              {String(nextCd.m).padStart(2, "0")}<span className="text-base opacity-60">m </span>
              {String(nextCd.s).padStart(2, "0")}<span className="text-base opacity-60">s</span>
            </div>
            <div className="mt-1 text-[10px] tracking-[0.3em] text-muted-foreground">
              {formatIraqTime(next.dateUTC)}
            </div>
          </div>
        </div>

        <p className="mt-6 text-xs text-muted-foreground">
          Group-stage teams are filled in after the FIFA draw. Only confirmed venues and stages are shown — no
          fictional matches.
        </p>
      </Panel>

      <Panel tag="TOURNAMENT" title="Key Countdowns" accent="blue">
        <Countdown label="World Cup Opening" target="2026-06-11T20:00:00Z" />
        <div className="mt-3"><Countdown label="Round of 16" target="2026-07-04T20:00:00Z" /></div>
        <div className="mt-3"><Countdown label="Grand Final · MetLife" target="2026-07-19T19:00:00Z" /></div>
      </Panel>

      <Panel className="lg:col-span-3" tag="CALENDAR" title="Confirmed Fixtures">
        <ul className="space-y-1.5">
          {WC_FIXTURES.map((m, i) => {
            const dt = new Date(m.dateUTC);
            const past = dt.getTime() < now;
            return (
              <li key={i}
                className={`grid grid-cols-12 items-center gap-3 rounded-sm border px-3 py-2 transition-all ${
                  past ? "border-violet-neon/10 bg-obsidian/30 opacity-50"
                       : "border-violet-neon/20 bg-obsidian/40 hover:border-violet-neon hover:-translate-y-0.5"
                }`}>
                <div className="col-span-3 font-mono text-[11px] neon-text">{formatIraqTime(m.dateUTC)}</div>
                <div className="col-span-3 text-[9px] tracking-[0.25em] neon-text-pink">{m.stage}</div>
                <div className="col-span-3 text-sm">{m.h} <span className="opacity-50">vs</span> {m.a}</div>
                <div className="col-span-3 truncate text-[10px] text-muted-foreground">{m.venue}</div>
              </li>
            );
          })}
        </ul>
      </Panel>
    </div>
  );
}

function formatIraqTime(utcISO: string) {
  const dt = new Date(utcISO);
  return dt.toLocaleString("en-GB", {
    timeZone: "Asia/Baghdad",
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false,
  });
}

/* ============================================================
   ACHIEVEMENTS — derived from real subject progress
   ============================================================ */

export function AchievementsSection() {
  const [subjects] = useSubjects();
  const [sat] = useSAT();
  const [ielts] = useIELTS();

  const items = subjects.map((s) => {
    const pct = s.total > 0 ? Math.round((s.done / s.total) * 100) : 0;
    return { n: `${s.name} Completed`, done: pct >= 100, p: pct };
  });
  items.push(
    { n: "SAT Goal Achieved", done: sat.target > 0 && sat.current >= sat.target,
      p: sat.target ? Math.min(100, Math.round((sat.current / sat.target) * 100)) : 0 },
    { n: "IELTS Goal Achieved", done: ielts.target > 0 && ielts.current >= ielts.target,
      p: ielts.target ? Math.min(100, Math.round((ielts.current / ielts.target) * 100)) : 0 },
  );

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((it) => (
        <motion.div key={it.n} whileHover={{ y: -4, scale: 1.02 }}
          className={`glass-panel relative overflow-hidden p-4 ${it.done ? "border-violet-neon/60" : "opacity-90"}`}>
          <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-50 blur-2xl"
            style={{ background: it.done ? "var(--violet-neon)" : "var(--muted)" }} />
          <div className="relative">
            {it.done ? <CheckCircle2 className="mb-2 h-5 w-5 text-violet-neon" />
                     : <Sparkles className="mb-2 h-5 w-5 text-muted-foreground" />}
            <div className="text-sm font-bold uppercase tracking-[0.18em]" style={{ fontFamily: "var(--font-display)" }}>{it.n}</div>
            <div className="mt-1 text-[10px] tracking-[0.3em] text-muted-foreground">
              {it.done ? "UNLOCKED" : `${it.p}% PROGRESS`}
            </div>
            {!it.done && <div className="mt-2"><NeonBar value={it.p} height={4} /></div>}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/* ============================================================
   TIMELINE / AI / ANALYTICS
   ============================================================ */

export function TimelineSection() {
  const stages = [
    { y: "2024", t: "Preparation Phase", d: "Foundations · habits · English ramp.", done: true },
    { y: "2025", t: "Sixth Grade Excellence", d: "Academic mastery · top of cohort.", done: true },
    { y: "2026", t: "SAT Preparation", d: "Reach target score.", active: true },
    { y: "2026", t: "IELTS Preparation", d: "Reach target band.", active: true },
    { y: "2026 – 2027", t: "University Applications", d: "Harvard · MIT · Stanford · Yale · Princeton." },
    { y: "2027", t: "Scholarship Acceptance", d: "Full funding secured." },
    { y: "2027+", t: "International Study", d: "Move abroad · build legacy." },
  ];
  return (
    <Panel tag="ROADMAP" title="Life Trajectory">
      <ol className="relative ml-3 border-l border-violet-neon/30 pl-6">
        {stages.map((s, i) => (
          <li key={i} className="relative mb-7 last:mb-0">
            <span className={`absolute -left-[34px] flex h-5 w-5 items-center justify-center rounded-full border-2 ${
              s.done ? "border-violet-neon bg-violet-neon"
                     : s.active ? "border-neon-pink bg-obsidian animate-pulse-neon"
                                : "border-violet-neon/40 bg-obsidian"
            }`} style={{ boxShadow: s.done || s.active ? "0 0 12px var(--violet-neon)" : "none" }} />
            <div className="text-[10px] tracking-[0.3em] text-muted-foreground">{s.y}</div>
            <div className="text-lg font-bold neon-text" style={{ fontFamily: "var(--font-display)" }}>{s.t}</div>
            <div className="text-sm text-foreground/80">{s.d}</div>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

export function AISection() {
  const [subjects] = useSubjects();
  const [sat] = useSAT();
  const [ielts] = useIELTS();
  const [planner] = usePlanner();

  const insights: { tag: string; color: "violet" | "pink" | "blue"; t: string }[] = [];
  const weakest = subjects.map((s) => ({ ...s, ...subjectTotals(s) })).filter((s) => s.total > 0)
    .sort((a, b) => (a.done / a.total) - (b.done / b.total))[0];
  if (weakest) insights.push({
    tag: "WEAKNESS", color: "pink",
    t: `${weakest.name} is your lowest completion at ${Math.round((weakest.done / weakest.total) * 100)}%. Schedule extra lectures this week.`,
  });
  if (sat.current > 0 && sat.current < sat.target) insights.push({
    tag: "SAT", color: "violet",
    t: `You are ${sat.target - sat.current} points below your SAT target. Focus on weakest section first.`,
  });
  if (ielts.current > 0 && ielts.current < ielts.target) insights.push({
    tag: "IELTS", color: "blue",
    t: `IELTS gap is ${(ielts.target - ielts.current).toFixed(1)} bands. Add daily speaking + writing.`,
  });
  if (planner.filter((t) => t.scope === "today" && !t.done).length === 0) insights.push({
    tag: "PLAN", color: "violet",
    t: "Today has no open tasks. Open Study Center and schedule the next lectures.",
  });
  if (insights.length === 0) insights.push({
    tag: "STATUS", color: "blue",
    t: "Enter your subject totals, SAT and IELTS scores so Violet can analyse real data.",
  });

  return (
    <div className="grid gap-3">
      {insights.map((i, k) => (
        <Panel key={k} tag={`VIOLET // ${i.tag}`} title="Strategic Recommendation" accent={i.color}>
          <p className="text-sm">{i.t}</p>
        </Panel>
      ))}
    </div>
  );
}

export function AnalyticsSection() {
  const [subjects] = useSubjects();
  const [planner] = usePlanner();
  const [focusLog] = useFocusLog();
  const [vocab] = useVocab();

  const totals = aggregate(subjects);
  const totalPlannedMin = planner.reduce((a, t) => a + t.duration, 0);
  const doneMin = planner.filter((t) => t.done).reduce((a, t) => a + t.duration, 0);

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (13 - i));
    const key = d.toDateString();
    const min = focusLog.filter((f) => f.completed && new Date(f.startedAt).toDateString() === key)
      .reduce((a, f) => a + f.durationMin, 0);
    return { date: d, min, label: d.toLocaleDateString("en-GB", { weekday: "short" })[0] };
  });
  const maxDay = Math.max(60, ...days.map((d) => d.min));
  const totalWeek = days.slice(7).reduce((a, d) => a + d.min, 0);
  const totalPrev = days.slice(0, 7).reduce((a, d) => a + d.min, 0);
  const trend = totalPrev > 0 ? Math.round(((totalWeek - totalPrev) / totalPrev) * 100) : 0;
  const activeDays = days.filter((d) => d.min > 0).length;
  const consistency = Math.round((activeDays / 14) * 100);

  const ranked = [...subjects].map((s) => {
    const t = subjectTotals(s);
    return { ...s, pct: t.total > 0 ? Math.round((t.done / t.total) * 100) : 0, t };
  }).sort((a, b) => b.pct - a.pct);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Panel tag="TOTALS" title="Core Metrics">
        <Stat label="Lectures Done" value={totals.done} unit={`/ ${totals.total}`} />
        <div className="mt-3"><Stat label="Curriculum %" value={`${totals.pct}%`} accent="pink" /></div>
        <div className="mt-3"><Stat label="Focus Sessions" value={focusLog.filter((f) => f.completed).length} accent="blue" /></div>
        <div className="mt-3"><Stat label="Vocab Total" value={vocab.length} /></div>
      </Panel>

      <Panel className="lg:col-span-2" tag="CONSISTENCY" title="14-Day Focus Chart" accent="pink">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="This Week" value={`${Math.floor(totalWeek/60)}h ${totalWeek%60}m`} />
          <Stat label="Trend" value={`${trend >= 0 ? "+" : ""}${trend}%`} accent={trend >= 0 ? "blue" : "pink"} />
          <Stat label="Active Days" value={`${activeDays}/14`} accent="blue" />
          <Stat label="Consistency" value={`${consistency}%`} accent="pink" />
        </div>
        <div className="mt-4 flex h-44 items-end gap-1 rounded-sm border border-violet-neon/15 bg-obsidian/40 p-3">
          {days.map((d, i) => {
            const h = (d.min / maxDay) * 100;
            return (
              <div key={i} className="group flex flex-1 flex-col items-center justify-end gap-1">
                <div className="w-full rounded-sm transition-all"
                  style={{
                    height: `${Math.max(2, h)}%`,
                    background: "linear-gradient(180deg, var(--violet-neon), var(--neon-pink))",
                    boxShadow: "0 0 12px var(--violet-neon)",
                    opacity: d.min > 0 ? 0.9 : 0.25,
                  }}
                  title={`${d.date.toLocaleDateString()} · ${d.min}m`} />
                <div className="text-[9px] tracking-widest text-muted-foreground">{d.label}</div>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel className="lg:col-span-3" tag="RANKING" title="Subject Completion Ranking" accent="blue">
        <div className="space-y-3">
          {ranked.map((s, i) => (
            <div key={s.id} className="rounded-sm border border-violet-neon/15 bg-obsidian/40 p-3 transition-all hover:border-violet-neon/50">
              <div className="mb-1 flex justify-between text-xs">
                <span className="flex items-center gap-2">
                  <span className="font-mono text-[10px] tracking-widest text-neon-pink">#{i + 1}</span>
                  <span>{s.name}</span>
                </span>
                <span className="neon-text font-mono">{s.pct}% · {s.t.done}/{s.t.total}{s.t.difficult ? ` · ${s.t.difficult} weak` : ""}</span>
              </div>
              <NeonBar value={s.pct} accent={s.accent} />
            </div>
          ))}
        </div>
      </Panel>

      <Panel className="lg:col-span-3" tag="PLANNER" title="Plan vs Execution" accent="violet">
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Planned" value={`${totalPlannedMin}m`} />
          <Stat label="Completed" value={`${doneMin}m`} accent="pink" />
          <Stat label="Execution Rate" value={`${totalPlannedMin ? Math.round((doneMin / totalPlannedMin) * 100) : 0}%`} accent="blue" />
        </div>
      </Panel>
    </div>
  );
}
