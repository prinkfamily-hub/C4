import { useEffect, useState, type ReactNode } from "react";
import { Plus, Trash2, RotateCcw, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel, NeonBar, Stat } from "./HUD";
import { useLocalState, KEYS, DEFAULT_SUBJECTS, DEFAULT_PROFILE, uid, localDate, chapterLectures, subjectTotals, taskProgress, rescheduleOverdue, normalizeTask, type Subject, type Chapter, type Topic, type Lecture, type TaskItem, type Mission, type OperatorProfile } from "@/lib/violet-store";

const inputClass = "min-w-0 w-full rounded-sm border border-violet-neon/30 bg-obsidian/60 px-3 py-2 text-sm outline-none focus:border-violet-neon";
function Control({ label, children }: { label: string; children: ReactNode }) {
  return <label className="min-w-0 space-y-1 text-xs text-muted-foreground"><span className="block">{label}</span>{children}</label>;
}
function Action({ children, onClick, label }: { children: ReactNode; onClick: () => void; label?: string }) {
  return <Button variant="ghost" className="btn-hud h-auto whitespace-normal" aria-label={label} onClick={onClick}>{children}</Button>;
}
export function useAcademicTasks() {
  const [stored, setTasks] = useLocalState<TaskItem[]>(KEYS.planner, []);
  const [legacy] = useLocalState<Mission[]>(KEYS.missions, []);
  const [subjects] = useLocalState<Subject[]>(KEYS.subjects, DEFAULT_SUBJECTS);
  useEffect(() => {
    if (!legacy.length) return;
    setTasks((tasks) => [...tasks, ...legacy.filter((m) => !tasks.some((t) => t.id === m.id)).map((m) => normalizeTask({
      id: m.id, lecture: m.title, scope: m.scope === "daily" ? "today" : m.scope === "weekly" ? "week" : "month",
      // Legacy slider percentages are not evidence of completed work.
      done: false,
    }))]);
  }, [legacy, setTasks]);
  const tasks = stored.map((t) => {
    if ((t.chapterId || t.lectureId) && taskProgress(t, subjects) === 100) return { ...t, status: "completed" as const, done: true };
    return t;
  });
  return [tasks, setTasks] as const;
}

export function ProfileEditor() {
  const [profile, setProfile] = useLocalState<OperatorProfile>(KEYS.profile, DEFAULT_PROFILE);
  return <div className="grid gap-3 sm:grid-cols-2">
    <Control label="Academic Stage"><input className={inputClass} value={profile.academicStage} onChange={(e) => setProfile({ ...profile, academicStage: e.target.value })} /></Control>
    <Control label="Graduation Year"><input type="number" min={2000} max={2100} className={inputClass} value={profile.graduationYear} onChange={(e) => setProfile({ ...profile, graduationYear: Number(e.target.value) })} /></Control>
    <Control label="Target Admission Year"><input type="number" min={2000} max={2100} className={inputClass} value={profile.targetYear} onChange={(e) => setProfile({ ...profile, targetYear: Number(e.target.value) })} /></Control>
    <Control label="Daily Study Goal (hours)"><input type="number" min={0} max={24} step={0.5} className={inputClass} value={profile.dailyStudyHours} onChange={(e) => setProfile({ ...profile, dailyStudyHours: Math.max(0, Math.min(24, Number(e.target.value))) })} /></Control>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={profile.gapYear} onChange={(e) => setProfile({ ...profile, gapYear: e.target.checked })} /> Gap Year</label>
  </div>;
}
export function ExamCountdowns() {
  const [profile, setProfile] = useLocalState<OperatorProfile>(KEYS.profile, DEFAULT_PROFILE);
  const [now, setNow] = useState(0);
  useEffect(() => { setNow(Date.now()); const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const patch = (id: string, data: Partial<OperatorProfile["countdowns"][number]>) => setProfile((p) => ({ ...p, countdowns: p.countdowns.map((c) => c.id === id ? { ...c, ...data } : c) }));
  return <div className="space-y-3">
    {profile.countdowns.map((c) => {
      const target = new Date(`${c.date}T00:00:00+03:00`).getTime();
      const diff = Math.max(0, target - now);
      return <div key={c.id} className="space-y-2 border-b border-violet-neon/20 pb-3">
        <Control label="Exam Name"><input className={inputClass} value={c.label} onChange={(e) => patch(c.id, { label: e.target.value })} /></Control>
        <Control label="Exam Date (Iraq)"><input type="date" className={inputClass} value={c.date} onChange={(e) => patch(c.id, { date: e.target.value })} /></Control>
        <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-mono neon-text">{!c.date ? "No date set" : target <= now ? "Date reached" : `${Math.floor(diff / 86400000)}d ${Math.floor(diff / 3600000) % 24}h ${Math.floor(diff / 60000) % 60}m`}</span><Action label={`Delete countdown ${c.label}`} onClick={() => setProfile((p) => ({ ...p, countdowns: p.countdowns.filter((x) => x.id !== c.id) }))}><Trash2 /></Action></div>
      </div>;
    })}
    <Action onClick={() => setProfile((p) => ({ ...p, countdowns: [...p.countdowns, { id: uid(), label: "", date: "" }] }))}><Plus /> Add Countdown</Action>
  </div>;
}

function editLectures(subject: Subject, chapterId: string, lectureId: string, edit: (l: Lecture) => Lecture): Subject {
  return { ...subject, chapters: (subject.chapters ?? []).map((c) => c.id !== chapterId ? c : { ...c,
    lectures: c.lectures.map((l) => !lectureId || l.id === lectureId ? edit(l) : l),
    topics: (c.topics ?? []).map((t) => ({ ...t, lectures: t.lectures.map((l) => !lectureId || l.id === lectureId ? edit(l) : l) })),
  }) };
}
export function AcademicTasks({ mode = "missions", initialFilter = "all" }: { mode?: "missions" | "study"; initialFilter?: "all" | TaskItem["scope"] }) {
  const [subjects, setSubjects] = useLocalState<Subject[]>(KEYS.subjects, DEFAULT_SUBJECTS);
  const [tasks, setTasks] = useAcademicTasks();
  const [draft, setDraft] = useState(() => normalizeTask({ id: "", startDate: localDate(), dueDate: localDate() }));
  const [error, setError] = useState("");
  const [filter, setFilter] = useState(initialFilter);
  const subject = subjects.find((s) => s.id === draft.subjectId);
  const chapter = subject?.chapters?.find((c) => c.id === draft.chapterId);
  const patch = (data: Partial<TaskItem>) => setDraft((d) => ({ ...d, ...data }));
  const updateStatus = (task: TaskItem, status: TaskItem["status"]) => {
    setTasks((arr) => arr.map((t) => t.id === task.id ? { ...t, status, done: status === "completed" } : t));
    if (status === "completed" && task.chapterId) setSubjects((arr) => arr.map((s) => s.id === task.subjectId ? editLectures(s, task.chapterId, task.lectureId, (l) => ({ ...l, status: l.status === "revised" ? "revised" : "done", completedAt: l.completedAt ?? Date.now() })) : s));
  };
  const visible = tasks.filter((t) => filter === "all" || t.scope === filter);
  const overdue = tasks.filter((t) => t.dueDate && t.dueDate < localDate() && !t.done);
  return <div className="space-y-4">
    <Panel tag={mode === "missions" ? "MISSION LINKS" : "STUDY PLANNER"} title={mode === "missions" ? "Define Academic Mission" : "Daily · Weekly · Monthly Schedule"} accent="pink">
      <form onSubmit={(e) => {
        e.preventDefault();
        if (!draft.lecture.trim()) { setError("Enter a mission title."); return; }
        if (draft.startDate && draft.dueDate && draft.dueDate < draft.startDate) { setError("Due date must be on or after start date."); return; }
        setTasks((arr) => [{ ...draft, id: uid(), lecture: draft.lecture.trim(), createdAt: Date.now() }, ...arr]);
        patch({ lecture: "", academicGoal: "" }); setError("");
      }} className="grid gap-3 sm:grid-cols-2">
        <Control label="Mission Title"><input required className={inputClass} value={draft.lecture} onChange={(e) => patch({ lecture: e.target.value })} /></Control>
        <Control label="Academic Goal"><input className={inputClass} value={draft.academicGoal} onChange={(e) => patch({ academicGoal: e.target.value })} /></Control>
        <Control label="Subject"><select className={inputClass} value={draft.subjectId} onChange={(e) => patch({ subjectId: e.target.value, chapterId: "", lectureId: "" })}><option value="">Unlinked</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Control>
        <Control label="Chapter"><select className={inputClass} value={draft.chapterId} onChange={(e) => patch({ chapterId: e.target.value, lectureId: "" })}><option value="">No chapter</option>{subject?.chapters?.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></Control>
        <Control label="Lecture"><select className={inputClass} value={draft.lectureId} onChange={(e) => patch({ lectureId: e.target.value })}><option value="">Whole chapter</option>{chapter && chapterLectures(chapter).map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}</select></Control>
        <Control label="Planned Minutes"><input type="number" min={0} className={inputClass} value={draft.duration} onChange={(e) => patch({ duration: Math.max(0, Number(e.target.value)) })} /></Control>
        <Control label="Start Date"><input type="date" className={inputClass} value={draft.startDate} onChange={(e) => patch({ startDate: e.target.value })} /></Control>
        <Control label="Due Date"><input type="date" min={draft.startDate} className={inputClass} value={draft.dueDate} onChange={(e) => patch({ dueDate: e.target.value })} /></Control>
        <Control label="Schedule"><select className={inputClass} value={draft.scope} onChange={(e) => patch({ scope: e.target.value as TaskItem["scope"] })}><option value="today">Daily</option><option value="week">Weekly</option><option value="month">Monthly</option></select></Control>
        <Control label="Priority"><select className={inputClass} value={draft.priority} onChange={(e) => patch({ priority: e.target.value as TaskItem["priority"] })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></Control>
        <p role="alert" className="text-xs text-neon-pink">{error}</p>
        <Button type="submit" variant="ghost" className="btn-hud"><Plus /> Add Mission</Button>
      </form>
    </Panel>
    <div className="flex flex-wrap items-center gap-2">
      <Control label="Mission Filter"><select className={inputClass} value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">All Missions</option><option value="today">Daily</option><option value="week">Weekly</option><option value="month">Monthly</option></select></Control>
      <Action onClick={() => setTasks(rescheduleOverdue(tasks, localDate()))}><RotateCcw /> Reschedule Overdue ({overdue.length})</Action>
    </div>
    <div className="grid gap-3 sm:grid-cols-2">
      {visible.map((task) => {
        const linked = subjects.find((s) => s.id === task.subjectId);
        const c = linked?.chapters?.find((x) => x.id === task.chapterId);
        const progress = taskProgress(task, subjects);
        return <Panel key={task.id} tag={`${task.scope.toUpperCase()} · ${task.priority.toUpperCase()}`} title={task.lecture}>
          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">{linked?.name ?? "Unlinked"}{task.chapterId ? ` / ${c?.title ?? "Deleted chapter"}` : ""}</p>
            <Control label="Academic Goal"><input className={inputClass} value={task.academicGoal} onChange={(e) => setTasks((arr) => arr.map((t) => t.id === task.id ? { ...t, academicGoal: e.target.value } : t))} /></Control>
            <Control label={`Status for ${task.lecture}`}><select className={inputClass} value={task.status} onChange={(e) => updateStatus(task, e.target.value as TaskItem["status"])}><option value="not_started">Not started</option><option value="in_progress">In progress</option><option value="completed">Completed</option><option value="postponed">Postponed</option></select></Control>
            <div className="grid gap-2 sm:grid-cols-2">{(["startDate", "dueDate"] as const).map((key) => <Control key={key} label={`${key === "startDate" ? "Start" : "Due"} Date for ${task.lecture}`}><input type="date" className={inputClass} value={task[key]} onChange={(e) => { const value = e.target.value; if ((key === "dueDate" && task.startDate && value < task.startDate) || (key === "startDate" && task.dueDate && value > task.dueDate)) return; setTasks((arr) => arr.map((t) => t.id === task.id ? { ...t, [key]: value } : t)); }} /></Control>)}</div>
            <div className="flex justify-between font-mono text-xs"><span>{task.duration} planned minutes</span><span className="neon-text">{progress}%</span></div><NeonBar value={progress} />
            {task.dueDate && task.dueDate < localDate() && !task.done && <p className="text-neon-pink">Overdue</p>}
            <Action label={`Delete mission ${task.lecture}`} onClick={() => setTasks((arr) => arr.filter((t) => t.id !== task.id))}><Trash2 /></Action>
          </div>
        </Panel>;
      })}
    </div>
  </div>;
}

export function HierarchicalStudy() {
  const [subjects, setSubjects] = useLocalState<Subject[]>(KEYS.subjects, DEFAULT_SUBJECTS);
  const [selected, setSelected] = useState("math");
  const active = subjects.find((s) => s.id === selected);
  const [chapterTitle, setChapterTitle] = useState("");
  const mutate = (fn: (s: Subject) => Subject) => setSubjects((arr) => arr.map((s) => s.id === selected ? fn(s) : s));
  return <div className="space-y-4">
    <div className="grid gap-4 sm:grid-cols-2">{subjects.map((s) => {
      const t = subjectTotals(s); const scores = (s.chapters ?? []).flatMap(chapterLectures).flatMap((l) => l.practiceScores ?? []);
      return <Panel key={s.id} tag="SUBJECT" title={s.name} accent={s.accent}>
        <div className="grid grid-cols-2 gap-3"><Stat label="Completion" value={`${t.total ? Math.round(t.done / t.total * 100) : 0}%`} /><Stat label="Remaining" value={Math.max(0, t.total - t.done)} /><Stat label="Revisions" value={t.revised} /><Stat label="Practice Average" value={scores.length ? `${(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)}%` : "—"} /></div>
        <div className="mt-3"><NeonBar value={t.total ? t.done / t.total * 100 : 0} accent={s.accent} /></div>
        {!s.chapters?.length && <div className="mt-3 grid grid-cols-2 gap-2"><Control label={`Total lectures for ${s.name}`}><input type="number" min={s.done} className={inputClass} value={s.total} onChange={(e) => setSubjects((arr) => arr.map((x) => x.id === s.id ? { ...x, total: Math.max(x.done, Number(e.target.value)) } : x))} /></Control><Control label={`Completed lectures for ${s.name}`}><input type="number" min={0} max={s.total} className={inputClass} value={s.done} onChange={(e) => setSubjects((arr) => arr.map((x) => x.id === s.id ? { ...x, done: Math.max(0, Math.min(x.total, Number(e.target.value))) } : x))} /></Control></div>}
        <div className="mt-3"><Action onClick={() => setSelected(s.id)}>Open {s.name}</Action></div>
      </Panel>;
    })}</div>
    <Panel tag="SUBJECT / CHAPTER / TOPIC / LECTURE" title={active?.name ?? "Study Records"} accent="blue">
      <div className="mb-4"><Control label="Study Subject"><select className={inputClass} value={selected} onChange={(e) => setSelected(e.target.value)}>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Control></div>
      <form className="mb-4 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (!chapterTitle.trim()) return; mutate((s) => ({ ...s, chapters: [...(s.chapters ?? []), { id: uid(), title: chapterTitle.trim(), lectures: [], topics: [] }] })); setChapterTitle(""); }}>
        <input aria-label="New Chapter" className={`${inputClass} flex-1`} value={chapterTitle} onChange={(e) => setChapterTitle(e.target.value)} /><Button type="submit" variant="ghost" className="btn-hud"><Plus /> Add Chapter</Button>
      </form>
      {active?.chapters?.map((c) => <ChapterTool key={`${selected}-${c.id}`} chapter={c} onChange={(next) => mutate((s) => ({ ...s, chapters: (s.chapters ?? []).map((old) => old.id === c.id ? next : old) }))} onDelete={() => mutate((s) => ({ ...s, chapters: (s.chapters ?? []).filter((old) => old.id !== c.id) }))} />)}
    </Panel>
    <AcademicTasks mode="study" />
  </div>;
}
function ChapterTool({ chapter, onChange, onDelete }: { chapter: Chapter; onChange: (c: Chapter) => void; onDelete: () => void }) {
  const [title, setTitle] = useState("");
  return <details open className="mb-4 border-b border-violet-neon/20 pb-4"><summary className="cursor-pointer text-base neon-text">{chapter.title}</summary>
    <div className="mt-3 space-y-3">
      <Action label={`Delete chapter ${chapter.title}`} onClick={onDelete}><Trash2 /></Action>
      {chapter.lectures.length > 0 && <LectureTool title="Existing Chapter Lectures" lectures={chapter.lectures} onChange={(lectures) => onChange({ ...chapter, lectures })} />}
      {(chapter.topics ?? []).map((t) => <TopicTool key={t.id} topic={t} onChange={(next) => onChange({ ...chapter, topics: (chapter.topics ?? []).map((old) => old.id === t.id ? next : old) })} onDelete={() => onChange({ ...chapter, topics: (chapter.topics ?? []).filter((old) => old.id !== t.id) })} />)}
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (!title.trim()) return; onChange({ ...chapter, topics: [...(chapter.topics ?? []), { id: uid(), title: title.trim(), lectures: [] }] }); setTitle(""); }}><input aria-label={`New Topic in ${chapter.title}`} className={`${inputClass} flex-1`} value={title} onChange={(e) => setTitle(e.target.value)} /><Button type="submit" variant="ghost" className="btn-hud"><Plus /> Add Topic</Button></form>
    </div>
  </details>;
}
function TopicTool({ topic, onChange, onDelete }: { topic: Topic; onChange: (t: Topic) => void; onDelete: () => void }) {
  return <details open className="border-l border-neon-blue/30 pl-3"><summary className="cursor-pointer text-sm neon-text-blue">{topic.title}</summary><Action label={`Delete topic ${topic.title}`} onClick={onDelete}><Trash2 /></Action><LectureTool title={topic.title} lectures={topic.lectures} onChange={(lectures) => onChange({ ...topic, lectures })} /></details>;
}
function LectureTool({ title, lectures, onChange }: { title: string; lectures: Lecture[]; onChange: (l: Lecture[]) => void }) {
  const [draft, setDraft] = useState("");
  return <div className="space-y-3">
    {lectures.map((l) => <LectureRow key={l.id} lecture={l} onChange={(next) => onChange(lectures.map((old) => old.id === l.id ? next : old))} onDelete={() => onChange(lectures.filter((old) => old.id !== l.id))} />)}
    <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (!draft.trim()) return; onChange([...lectures, { id: uid(), title: draft.trim(), status: "todo", revisionCount: 0, practiceScores: [] }]); setDraft(""); }}><input aria-label={`New Lecture in ${title}`} className={`${inputClass} flex-1`} value={draft} onChange={(e) => setDraft(e.target.value)} /><Button type="submit" variant="ghost" className="btn-hud"><Plus /> Add Lecture</Button></form>
  </div>;
}
function LectureRow({ lecture: l, onChange, onDelete }: { lecture: Lecture; onChange: (l: Lecture) => void; onDelete: () => void }) {
  const [score, setScore] = useState("");
  return <div className="space-y-2 border-b border-violet-neon/15 py-3">
    <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-mono text-sm">{l.title}</span><span className="text-xs neon-text">{l.status.toUpperCase()} · {l.revisionCount ?? (l.status === "revised" ? 1 : 0)} revisions</span></div>
    <div className="flex flex-wrap gap-2"><Action label={`Complete ${l.title}`} onClick={() => onChange({ ...l, status: "done", completedAt: l.completedAt ?? Date.now() })}><CheckCircle2 /> Complete</Action><Action label={`Revise ${l.title}`} onClick={() => onChange({ ...l, status: "revised", completedAt: l.completedAt ?? Date.now(), revisionCount: (l.revisionCount ?? (l.status === "revised" ? 1 : 0)) + 1 })}><RotateCcw /> Revise</Action><Action label={`Mark difficult ${l.title}`} onClick={() => onChange({ ...l, status: "difficult" })}>Difficult</Action><Action label={`Reset ${l.title}`} onClick={() => { const { completedAt: _completedAt, ...rest } = l; onChange({ ...rest, status: "todo" }); }}>Not started</Action><Action label={`Delete lecture ${l.title}`} onClick={onDelete}><Trash2 /></Action></div>
    <Control label={`Notes for ${l.title}`}><textarea className={inputClass} value={l.note ?? ""} onChange={(e) => onChange({ ...l, note: e.target.value })} /></Control>
    <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); const n = Number(score); if (!score || !Number.isFinite(n) || n < 0 || n > 100) return; onChange({ ...l, practiceScores: [...(l.practiceScores ?? []), n] }); setScore(""); }}><Control label={`Practice Score for ${l.title} (%)`}><input type="number" min={0} max={100} step="any" className={inputClass} value={score} onChange={(e) => setScore(e.target.value)} /></Control><Button type="submit" variant="ghost" className="btn-hud"><Plus /> Log Score</Button></form>
    <div className="text-xs text-muted-foreground">Practice scores: {(l.practiceScores ?? []).length ? l.practiceScores?.map((n) => `${n}%`).join(" · ") : "—"}</div>
  </div>;
}
