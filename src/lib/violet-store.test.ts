import { describe, expect, test } from "bun:test";
import { dailyTaskSnapshot, normalizeProject, projectSnapshot, type PersonalProject, type TaskItem } from "./violet-store";

const task = (patch: Partial<TaskItem>): TaskItem => ({
  id: patch.id ?? "t",
  subjectId: "",
  chapterId: "",
  lectureId: "",
  academicGoal: "",
  startDate: "",
  dueDate: "",
  status: patch.done ? "completed" : "not_started",
  lecture: patch.lecture ?? "Lecture",
  duration: patch.duration ?? 30,
  priority: "medium",
  scope: patch.scope ?? "today",
  done: patch.done ?? false,
  createdAt: 1,
  ...patch,
});

describe("command snapshots", () => {
  test("daily tasks follow due dates and fall back to the today scope", () => {
    const snapshot = dailyTaskSnapshot([
      task({ id: "a", dueDate: "2026-12-11", done: true, duration: 20 }),
      task({ id: "b", dueDate: "2026-12-11", scope: "week", duration: 40 }),
      task({ id: "c", scope: "today", duration: 15 }),
      task({ id: "d", dueDate: "2026-12-12", scope: "today" }),
    ], "2026-12-11");
    expect(snapshot.total).toBe(3);
    expect(snapshot.done).toBe(1);
    expect(snapshot.pct).toBe(33);
    expect(snapshot.minutes).toBe(75);
    expect(snapshot.doneMinutes).toBe(20);
  });

  test("2029 projects count only the selected target year", () => {
    const projects: PersonalProject[] = [
      normalizeProject({ id: "p1", title: "Lab", status: "completed", targetYear: 2029 }),
      normalizeProject({ id: "p2", title: "Portfolio", status: "in_progress", targetYear: 2029 }),
      normalizeProject({ id: "p3", title: "Later", status: "completed", targetYear: 2030 }),
      normalizeProject({ id: "p4", title: "Legacy" }),
    ];
    const snapshot = projectSnapshot(projects, 2029);
    expect(snapshot.total).toBe(3);
    expect(snapshot.done).toBe(1);
    expect(snapshot.open).toBe(2);
    expect(snapshot.pct).toBe(33);
    expect(projectSnapshot([], 2029).pct).toBe(0);
  });
});
