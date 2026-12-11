import { z } from "zod";
import { KEYS } from "./violet-store";

const number = z.number().finite().nonnegative();
const lecture = z.object({ id: z.string(), title: z.string(), status: z.enum(["todo", "done", "revised", "difficult"]),
  note: z.string().optional(), completedAt: number.optional(), revisionCount: number.int().optional(),
  practiceScores: z.array(number.max(100)).optional() }).passthrough();
const chapter = z.object({ id: z.string(), title: z.string(), lectures: z.array(lecture),
  topics: z.array(z.object({ id: z.string(), title: z.string(), lectures: z.array(lecture) })).optional() }).passthrough();
const task = z.object({ id: z.string(), subjectId: z.string(), lecture: z.string(), duration: number,
  priority: z.enum(["low", "medium", "high"]), scope: z.enum(["today", "week", "month"]), done: z.boolean(), createdAt: number,
  chapterId: z.string().optional(), lectureId: z.string().optional(), academicGoal: z.string().optional(),
  startDate: z.string().optional(), dueDate: z.string().optional(),
  status: z.enum(["not_started", "in_progress", "completed", "postponed"]).optional() }).passthrough();
const schemas: Record<string, z.ZodTypeAny> = {
  [KEYS.subjects]: z.array(z.object({ id: z.string(), name: z.string(), total: number, done: number, weak: number,
    accent: z.enum(["violet", "pink", "blue"]), chapters: z.array(chapter).optional() }).passthrough()),
  [KEYS.planner]: z.array(task),
  [KEYS.missions]: z.array(z.object({ id: z.string(), title: z.string(), scope: z.enum(["daily", "weekly", "monthly"]), progress: number.max(100) })),
  [KEYS.profile]: z.object({ academicStage: z.string(), graduationYear: number.int(), gapYear: z.boolean(),
    targetYear: number.int(), dailyStudyHours: number.max(24),
    countdowns: z.array(z.object({ id: z.string(), label: z.string(), date: z.string() })) }),
  [KEYS.sat]: z.object({ current: number, target: number }),
  [KEYS.ielts]: z.object({ current: number, target: number }),
  [KEYS.focusSessions]: z.array(z.object({ id: z.string(), startedAt: number, durationMin: number,
    mode: z.enum(["50/10", "90/20", "deep"]), completed: z.boolean() })),
  [KEYS.vocab]: z.array(z.object({ id: z.string(), word: z.string(), meaning: z.string(), addedAt: number })),
  [KEYS.projects]: z.array(z.object({ id: z.string(), title: z.string(), milestone: z.string(), dueDate: z.string(),
    impact: z.string(), status: z.enum(["not_started", "in_progress", "completed"]), targetYear: number.int(), createdAt: number })),
};
export function parseBackup(input: unknown) {
  const backup = z.object({ format: z.literal("violet-os"), version: z.literal(1), data: z.record(z.unknown()) }).parse(input);
  for (const [key, value] of Object.entries(backup.data)) {
    if (!key.startsWith("violet.") || key.length > 120) throw new Error("Only VIOLET records can be imported.");
    schemas[key]?.parse(value);
  }
  return backup;
}
export function exportBackup() {
  const data: Record<string, unknown> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith("violet.")) data[key] = JSON.parse(localStorage.getItem(key) ?? "null");
  }
  return { format: "violet-os", version: 1, data };
}
export function importBackup(input: unknown) {
  const backup = parseBackup(input);
  const previous = new Map<string, string | null>();
  try {
    for (const [key, value] of Object.entries(backup.data)) {
      previous.set(key, localStorage.getItem(key));
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch (error) {
    for (const [key, value] of previous) {
      if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value);
    }
    throw error;
  }
  window.dispatchEvent(new Event("violet-storage"));
}