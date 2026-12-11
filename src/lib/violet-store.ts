import { useCallback, useEffect, useState, type SetStateAction } from "react";

/**
 * Tiny typed localStorage hook. SSR-safe.
 */
export function useLocalState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const read = () => {
      try {
        const raw = localStorage.getItem(key);
        if (raw != null) setValue(normalizeStored(key, JSON.parse(raw)) as T);
      } catch { /* Keep current state if storage is unavailable. */ }
    };
    read();
    window.addEventListener("violet-storage", read);
    window.addEventListener("storage", read);
    setHydrated(true);
    return () => {
      window.removeEventListener("violet-storage", read);
      window.removeEventListener("storage", read);
    };
  }, [key]);

  const update = useCallback((action: SetStateAction<T>) => {
    if (!hydrated) return;
    let current = value;
    try {
      const raw = localStorage.getItem(key);
      if (raw != null) current = normalizeStored(key, JSON.parse(raw)) as T;
    } catch { /* Fall back to in-memory state. */ }
    const next = typeof action === "function" ? (action as (v: T) => T)(current) : action;
    localStorage.setItem(key, JSON.stringify(next));
    setValue(next);
    window.dispatchEvent(new Event("violet-storage"));
  }, [key, value, hydrated]);
  const reset = useCallback(() => update(initial), [initial, update]);
  return [value, update, reset] as const;
}

/* ============================================================
   Types
   ============================================================ */

export type LectureStatus = "todo" | "done" | "revised" | "difficult";

export type Lecture = {
  id: string;
  title: string;
  status: LectureStatus;
  note?: string;
  completedAt?: number;
  revisionCount?: number;
  practiceScores?: number[];
};

export type Topic = { id: string; title: string; lectures: Lecture[] };
export type Chapter = {
  id: string;
  title: string;
  lectures: Lecture[];
  topics?: Topic[];
};

export type Subject = {
  id: string;
  name: string;
  total: number;     // legacy fallback total lectures
  done: number;      // legacy fallback completed lectures
  weak: number;      // weak topics count (user-tracked)
  accent: "violet" | "pink" | "blue";
  chapters?: Chapter[];
};

export type ScoreTrack = { current: number; target: number };

export type Priority = "low" | "medium" | "high";

export type TaskStatus = "not_started" | "in_progress" | "completed" | "postponed";
export type TaskItem = {
  id: string;
  subjectId: string;
  chapterId: string;
  lectureId: string;
  academicGoal: string;
  startDate: string;
  dueDate: string;
  status: TaskStatus;
  lecture: string;
  duration: number;      // minutes
  priority: Priority;
  scope: "today" | "week" | "month";
  done: boolean;
  createdAt: number;
};
export type PlannerTask = TaskItem;

export type Mission = {
  id: string;
  title: string;
  scope: "daily" | "weekly" | "monthly";
  progress: number; // 0..100
};

export type ProjectStatus = "not_started" | "in_progress" | "completed";
export type PersonalProject = {
  id: string;
  title: string;
  milestone: string;
  dueDate: string;
  impact: string;
  status: ProjectStatus;
  targetYear: number;
  createdAt: number;
};

export type FocusSession = {
  id: string;
  startedAt: number;
  durationMin: number;     // actual focused minutes
  mode: "50/10" | "90/20" | "deep";
  completed: boolean;
};

export type VocabWord = {
  id: string;
  word: string;
  meaning: string;
  addedAt: number;
};

/* Subject lecture totals derived from chapters when present */
export function chapterLectures(c: Chapter): Lecture[] {
  return [...c.lectures, ...(c.topics ?? []).flatMap((t) => t.lectures)];
}
export function subjectTotals(s: Subject) {
  if (s.chapters && s.chapters.length) {
    const all = s.chapters.flatMap(chapterLectures);
    const total = all.length;
    const done = all.filter((l) => l.status === "done" || l.status === "revised").length;
    const revised = all.reduce((n, l) => n + (l.revisionCount ?? (l.status === "revised" ? 1 : 0)), 0);
    const difficult = all.filter((l) => l.status === "difficult").length;
    return { total, done, revised, difficult };
  }
  return { total: s.total, done: s.done, revised: 0, difficult: s.weak };
}

/* ============================================================
   Defaults
   ============================================================ */

export const DEFAULT_SUBJECTS: Subject[] = [
  { id: "math", name: "Mathematics",     total: 0, done: 0, weak: 0, accent: "pink",   chapters: [] },
  { id: "phys", name: "Physics",         total: 0, done: 0, weak: 0, accent: "blue",   chapters: [] },
  { id: "chem", name: "Chemistry",       total: 0, done: 0, weak: 0, accent: "pink",   chapters: [] },
  { id: "bio",  name: "Biology",         total: 0, done: 0, weak: 0, accent: "violet", chapters: [] },
  { id: "ara",  name: "Arabic",          total: 0, done: 0, weak: 0, accent: "violet", chapters: [] },
  { id: "eng",  name: "English",         total: 0, done: 0, weak: 0, accent: "blue",   chapters: [] },
  { id: "islamic", name: "Islamic",      total: 0, done: 0, weak: 0, accent: "pink", chapters: [] },
];

export const DEFAULT_SAT: ScoreTrack   = { current: 0, target: 1500 };
export const DEFAULT_IELTS: ScoreTrack = { current: 0, target: 7.5 };

export const uid = () => Math.random().toString(36).slice(2, 10);

/* Common storage keys */
export const KEYS = {
  subjects: "violet.subjects.v3",
  sat: "violet.sat.v1",
  ielts: "violet.ielts.v1",
  planner: "violet.planner.v1",
  missions: "violet.missions.v1",
  focusSessions: "violet.focus.sessions.v1",
  vocab: "violet.english.vocab.v1",
  streak: "violet.streak.v1",
  profile: "violet.profile.v1",
  projects: "violet.projects.v1",
} as const;

export type OperatorProfile = {
  academicStage: string;
  graduationYear: number;
  gapYear: boolean;
  targetYear: number;
  dailyStudyHours: number;
  countdowns: { id: string; label: string; date: string }[];
};
export const DEFAULT_PROFILE: OperatorProfile = {
  academicStage: "Scientific Track", graduationYear: 2027, gapYear: false,
  targetYear: 2029, dailyStudyHours: 7, countdowns: [],
};
export function localDate(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
export function normalizeTask(t: Partial<TaskItem> & { id: string }): TaskItem {
  return { id: t.id, subjectId: t.subjectId ?? "", chapterId: t.chapterId ?? "", lectureId: t.lectureId ?? "",
    academicGoal: t.academicGoal ?? "", startDate: t.startDate ?? "", dueDate: t.dueDate ?? "",
    status: t.status ?? (t.done ? "completed" : "not_started"), lecture: t.lecture ?? "",
    duration: t.duration ?? 0, priority: t.priority ?? "medium", scope: t.scope ?? "today",
    done: t.status ? t.status === "completed" : (t.done ?? false), createdAt: t.createdAt ?? 0 };
}
export function taskProgress(task: TaskItem, subjects: Subject[]) {
  const subject = subjects.find((s) => s.id === task.subjectId);
  const chapters = subject?.chapters ?? [];
  const lectures = chapters.filter((c) => !task.chapterId || c.id === task.chapterId).flatMap(chapterLectures)
    .filter((l) => !task.lectureId || l.id === task.lectureId);
  if ((task.chapterId || task.lectureId) && lectures.length) {
    return Math.round(lectures.filter((l) => l.status === "done" || l.status === "revised").length / lectures.length * 100);
  }
  return task.status === "completed" ? 100 : 0;
}
export function normalizeProject(p: Partial<PersonalProject> & { id: string }): PersonalProject {
  const status: ProjectStatus = p.status === "in_progress" || p.status === "completed" ? p.status : "not_started";
  const year = Number(p.targetYear);
  return {
    id: p.id,
    title: p.title ?? "",
    milestone: p.milestone ?? "",
    dueDate: p.dueDate ?? "",
    impact: p.impact ?? "",
    status,
    targetYear: Number.isFinite(year) && year >= 2000 && year <= 2100 ? year : 2029,
    createdAt: p.createdAt ?? 0,
  };
}
export function dailyTaskSnapshot(tasks: TaskItem[], date = localDate()) {
  const today = tasks.filter((t) => (t.dueDate ? t.dueDate === date : t.scope === "today"));
  const done = today.filter((t) => t.done).length;
  const minutes = today.reduce((sum, task) => sum + task.duration, 0);
  const doneMinutes = today.filter((t) => t.done).reduce((sum, task) => sum + task.duration, 0);
  return {
    tasks: today,
    total: today.length,
    done,
    open: today.length - done,
    pct: today.length ? Math.round((done / today.length) * 100) : 0,
    minutes,
    doneMinutes,
  };
}
export function projectSnapshot(projects: PersonalProject[], year = 2029) {
  const list = projects.filter((project) => project.targetYear === year);
  const done = list.filter((project) => project.status === "completed").length;
  return {
    projects: list,
    total: list.length,
    done,
    open: list.length - done,
    pct: list.length ? Math.round((done / list.length) * 100) : 0,
  };
}
export function rescheduleOverdue(tasks: TaskItem[], date: string) {
  return tasks.map((t) => t.dueDate && t.dueDate < date && t.status !== "completed"
    ? { ...t, startDate: date, dueDate: date, status: "postponed" as const, done: false } : t);
}
function normalizeStored(key: string, data: unknown): unknown {
  if (key === KEYS.planner && Array.isArray(data)) return data.map(normalizeTask);
  if (key === KEYS.projects && Array.isArray(data)) {
    return data
      .filter((item): item is Partial<PersonalProject> & { id: string } => !!item && typeof item === "object" && typeof (item as PersonalProject).id === "string")
      .map(normalizeProject);
  }
  if (key === KEYS.subjects && Array.isArray(data)) {
    const subjects = data as Subject[];
    // Keep all existing records, including legacy Literature, without inventing progress.
    return [...subjects.map((s) => s.id === "ara" ? { ...s, name: "Arabic" } : s),
      ...DEFAULT_SUBJECTS.filter((s) => !subjects.some((old) => old.id === s.id))];
  }
  return data;
}
