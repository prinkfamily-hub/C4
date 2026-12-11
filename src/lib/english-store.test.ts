import { describe, expect, test } from "bun:test";
import {
  assistantLearningContext,
  currentStreak,
  EMPTY_LEARNING_STATE,
  minutesThisWeek,
  nextIntervalDays,
  normalizeLearningState,
  recordGrammarAttempt,
  recordLessonResult,
  applyReview,
  vocabularyFromLegacy,
} from "./english-store";
import type { ActivityRecord, LearningState } from "./english-types";

const NOW = new Date("2026-12-09T12:00:00Z");

const activity = (skill: ActivityRecord["skill"], minutes: number, daysAgo: number): ActivityRecord => ({
  id: `a-${skill}-${daysAgo}`,
  skill,
  level: "B1",
  title: `${skill} session`,
  minutes,
  completedAt: new Date(NOW.getTime() - daysAgo * 86_400_000).toISOString(),
});

const withActivities = (list: ActivityRecord[]): LearningState => ({ ...EMPTY_LEARNING_STATE, activities: list });

describe("legacy vocabulary migration", () => {
  test("an old word/meaning entry becomes a review card due today", () => {
    const card = vocabularyFromLegacy({ id: "w1", word: "reluctant", meaning: "unwilling", addedAt: Date.parse("2026-12-01T09:00:00Z") }, NOW);
    expect(card?.term).toBe("reluctant");
    expect(card?.definition).toBe("unwilling");
    expect(card?.collection).toBe("Legacy");
    expect(card?.nextReviewAt).toBe(NOW.toISOString());
    expect(card?.intervalDays).toBe(0);
  });

  test("legacy words merge into the saved list without duplicating a term", () => {
    const existing = { ...EMPTY_LEARNING_STATE, vocabulary: [vocabularyFromLegacy({ word: "reluctant", meaning: "unwilling" }, NOW)!] };
    const merged = normalizeLearningState(existing, [{ word: "reluctant", meaning: "unwilling" }, { word: "diligent", meaning: "hard-working" }], NOW);
    expect(merged.vocabulary.map((w) => w.term)).toEqual(["reluctant", "diligent"]);
  });

  test("an entry with no term is dropped instead of stored as a blank card", () => {
    expect(vocabularyFromLegacy({ meaning: "no word here" }, NOW)).toBeNull();
  });
});

describe("spaced repetition", () => {
  test("a brand new card reviewed as good is due in 1 day, then 6", () => {
    const fresh = vocabularyFromLegacy({ word: "diligent", meaning: "hard-working" }, NOW)!;
    expect(nextIntervalDays(fresh, "good")).toBe(1);
    const once = applyReview(fresh, "good", NOW);
    expect(once.repetitions).toBe(1);
    expect(nextIntervalDays(once, "good")).toBe(6);
  });

  test("again resets the card to today and clears its repetitions", () => {
    const mature = applyReview(applyReview(vocabularyFromLegacy({ word: "diligent", meaning: "hard-working" }, NOW)!, "good", NOW), "good", NOW);
    const reset = applyReview(mature, "again", NOW);
    expect(reset.intervalDays).toBe(0);
    expect(reset.repetitions).toBe(0);
    expect(reset.nextReviewAt).toBe(NOW.toISOString());
    expect(reset.totalReviews).toBe(mature.totalReviews + 1);
    expect(reset.correctReviews).toBe(mature.correctReviews);
  });

  test("a correct review grows the interval and the correct count", () => {
    const once = applyReview(vocabularyFromLegacy({ word: "diligent", meaning: "hard-working" }, NOW)!, "good", NOW);
    const twice = applyReview(once, "good", NOW);
    expect(twice.intervalDays).toBe(6);
    expect(twice.correctReviews).toBe(2);
    expect(twice.totalReviews).toBe(2);
  });
});

describe("grammar and lesson records", () => {
  test("a score of 80 or more marks a topic mastered", () => {
    const after = recordGrammarAttempt(EMPTY_LEARNING_STATE, "past-simple", { score: 80 }, NOW);
    expect(after.grammar["past-simple"].status).toBe("mastered");
    expect(after.grammar["past-simple"].bestScore).toBe(80);
  });

  test("a later weak score does not un-master a mastered topic", () => {
    let state = recordGrammarAttempt(EMPTY_LEARNING_STATE, "past-simple", { score: 100 }, NOW);
    state = recordGrammarAttempt(state, "past-simple", { score: 20 }, NOW);
    expect(state.grammar["past-simple"].status).toBe("mastered");
    expect(state.grammar["past-simple"].lastScore).toBe(20);
    expect(state.grammar["past-simple"].bestScore).toBe(100);
    expect(state.grammar["past-simple"].attempts).toBe(2);
  });

  test("a score of 49 keeps a topic in needs-revision", () => {
    const after = recordGrammarAttempt(EMPTY_LEARNING_STATE, "past-simple", { score: 49 }, NOW);
    expect(after.grammar["past-simple"].status).toBe("needs-revision");
  });

  test("a completed lesson keeps its best score even if repeated worse", () => {
    let state = recordLessonResult(EMPTY_LEARNING_STATE, "l1", { score: 90, completed: true }, NOW);
    state = recordLessonResult(state, "l1", { score: 60, completed: true }, NOW);
    expect(state.lessons["l1"].score).toBe(90);
    expect(state.lessons["l1"].status).toBe("completed");
  });
});

describe("streak and weekly totals", () => {
  test("consecutive days of saved activity count as a streak", () => {
    const state = withActivities([activity("reading", 20, 0), activity("listening", 25, 1), activity("writing", 15, 2)]);
    expect(currentStreak(state, NOW)).toBe(3);
  });

  test("a gap day ends the streak at the most recent run", () => {
    const state = withActivities([activity("reading", 20, 0), activity("listening", 25, 1), activity("writing", 15, 3)]);
    expect(currentStreak(state, NOW)).toBe(2);
  });

  test("an empty record has a zero streak", () => {
    expect(currentStreak(EMPTY_LEARNING_STATE, NOW)).toBe(0);
  });

  test("weekly minutes ignore anything older than seven days", () => {
    const state = withActivities([activity("reading", 20, 0), activity("listening", 25, 6), activity("writing", 90, 9)]);
    expect(minutesThisWeek(state, NOW)).toBe(45);
  });

  test("the assistant context reports saved vocabulary and weekly minutes only", () => {
    const state = {
      ...withActivities([activity("speaking", 30, 0)]),
      vocabulary: [vocabularyFromLegacy({ word: "diligent", meaning: "hard-working" }, NOW)!],
    };
    const context = assistantLearningContext(state, NOW);
    expect(context.weeklyMinutes).toBe(30);
    expect(context.vocabularyTotal).toBe(1);
    expect(context.vocabularyDue).toBe(1);
    expect(context.grammarMastered).toBe(0);
    expect(context.recentActivities[0]).toContain("speaking");
  });
});
