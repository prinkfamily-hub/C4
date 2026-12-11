import { describe, expect, test } from "bun:test";
import { EMPTY_LEARNING_STATE, normalizeLearningState, recordWorkout, saveWritingEntry, scoreWorkout, workoutHistory } from "./english-store";
import type { ActivityRecord, WritingEntry } from "./english-types";

const attempt = (skill: ActivityRecord["skill"]): ActivityRecord => ({ id: `attempt-${skill}`, skill, level: "A2", resourceId: `exercise-${skill}`, title: `${skill} practice`, minutes: 12, completedAt: "2026-12-09T20:40:00Z", notes: "My actual response", selfAssessment: 4 });

describe("skill workout history", () => {
  for (const skill of ["listening", "speaking", "reading", "writing", "pronunciation"] as const) {
    test(`${skill} attempts survive saving and reading without replacing other logs`, () => {
      const before = recordWorkout(EMPTY_LEARNING_STATE, { ...attempt("reading"), id: "previous" });
      const after = recordWorkout(before, attempt(skill));
      const restored = normalizeLearningState(JSON.parse(JSON.stringify(after)));
      expect(restored.activities).toHaveLength(2);
      expect(workoutHistory(restored, skill).find((a) => a.id === `attempt-${skill}`)).toEqual(attempt(skill));
      expect(restored.activities[1]?.id).toBe("previous");
    });
  }
  test("comprehension scores come from the submitted answers", () => {
    const questions = [{ id: "q1", correctIndex: 2 }, { id: "q2", correctIndex: 1 }];
    expect(scoreWorkout(questions, { q1: 2, q2: 0 })).toBe(50);
    expect(scoreWorkout(questions, { q1: 2, q2: 1 })).toBe(100);
    expect(scoreWorkout(questions, {})).toBe(0);
  });
  test("writing drafts do not count as completed attempts; completion preserves revisions", () => {
    const entry: WritingEntry = { id: "essay", title: "Routine", level: "A2", type: "paragraph", prompt: "Describe your routine", content: "I study daily.", isDraft: true, feedbackNotes: "", createdAt: "2026-12-09T20:40:00Z", updatedAt: "2026-12-09T20:40:00Z", revisions: [{ id: "rev1", content: "I study daily.", savedAt: "2026-12-09T20:40:00Z", note: "Draft saved" }] };
    const draft = saveWritingEntry(EMPTY_LEARNING_STATE, entry);
    expect(draft.activities).toHaveLength(0);
    const complete = recordWorkout(draft, attempt("writing"), { ...entry, isDraft: false, content: "I study every evening.", revisions: [{ id: "rev2", content: "I study every evening.", savedAt: "2026-12-09T20:45:00Z", note: "Workout completed" }, ...entry.revisions] });
    expect(complete.activities).toHaveLength(1);
    expect(complete.writing).toHaveLength(1);
    expect(complete.writing[0]?.isDraft).toBe(false);
    expect(complete.writing[0]?.revisions.map((r) => r.id)).toEqual(["rev2", "rev1"]);
  });
});
