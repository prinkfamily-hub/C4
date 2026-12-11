import { useCallback, useEffect, useState, type SetStateAction } from "react";
import { KEYS, localDate, uid, useLocalState } from "./violet-store";
import {
  CEFR_LEVELS,
  SKILL_AREAS,
  type ActivityRecord,
  type AssessmentAttempt,
  type AssistantMessage,
  type CefrLevel,
  type CompanionEvent,
  type ExamAttempt,
  type GrammarRecord,
  type GrammarStatus,
  type LearningProfile,
  type LearningState,
  type LessonRecord,
  type VocabularyWord,
  type WritingEntry,
  type WritingRevision,
  type LessonEvidence,
} from "./english-types";

/* ============================================================
   Storage
   ============================================================ */

export const ENGLISH_KEYS = {
  learning: "violet.english.learning.v1",
} as const;

export const DEFAULT_PROFILE: LearningProfile = {
  startingLevel: "A2",
  currentLevel: "A2",
  targetLevel: "C1",
  accent: "American English",
  dailyTargetMinutes: 45,
  weeklyTargetMinutes: 300,
  priorities: [],
};

export const DEFAULT_EXAM_TARGETS = { "SAT English": 1500, IELTS: 7.5 };

export const EMPTY_LEARNING_STATE: LearningState = {
  version: 1,
  profile: DEFAULT_PROFILE,
  lessons: {},
  grammar: {},
  vocabulary: [],
  activities: [],
  writing: [],
  assessments: [],
  examAttempts: [],
  examTargets: { ...DEFAULT_EXAM_TARGETS },
  savedSounds: [],
  assistantMessages: [],
  companionEvents: [],
  lessonEvidence: [],
  lessonNotes: {},
  lessonOverrides: {},
  favoriteLessons: [],
  recentLessons: [],
  reviewRecords: [],
  reviewSettings: { dailyLimit: 20 },
  errors: [],
  resources: [],
  customLessons: [],
  hiddenLessons: [],
  deletedVocabularyIds: [],
  pronunciationNotes: [],
};

/* ============================================================
   Spaced repetition
   ============================================================ */

export type ReviewQuality = "again" | "hard" | "good" | "easy";

/**
 * Interval progression for one review. `again` resets the card to today so it
 * reappears in the same session; the other qualities grow the gap.
 */
export function nextIntervalDays(word: VocabularyWord, quality: ReviewQuality): number {
  const current = word.intervalDays || 0;
  if (quality === "again") return 0;
  if (quality === "hard") return Math.max(1, Math.round(current * 1.2));
  if (word.repetitions === 0) return 1;
  if (word.repetitions === 1) return 6;
  if (quality === "easy") return Math.max(4, Math.round(current * 3));
  return Math.max(2, Math.round(current * 2.5));
}

export function applyReview(word: VocabularyWord, quality: ReviewQuality, now = new Date()): VocabularyWord {
  const intervalDays = nextIntervalDays(word, quality);
  const due = new Date(now.getTime());
  due.setDate(due.getDate() + intervalDays);
  const correct = quality !== "again";
  return {
    ...word,
    intervalDays,
    repetitions: quality === "again" ? 0 : word.repetitions + 1,
    correctReviews: word.correctReviews + (correct ? 1 : 0),
    totalReviews: word.totalReviews + 1,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: due.toISOString(),
  };
}

export function isDue(word: VocabularyWord, now = new Date()): boolean {
  const next = Date.parse(word.nextReviewAt);
  return Number.isNaN(next) || next <= now.getTime();
}

/* ============================================================
   Legacy migration
   ============================================================ */

type LegacyVocabEntry = { id?: string; word?: string; term?: string; meaning?: string; definition?: string; addedAt?: number; createdAt?: string };

/** Turns a pre-existing word list entry into a full spaced-repetition card. */
export function vocabularyFromLegacy(entry: LegacyVocabEntry, now = new Date()): VocabularyWord | null {
  const term = (entry.term ?? entry.word ?? "").trim();
  if (!term) return null;
  const definition = (entry.definition ?? entry.meaning ?? "").trim();
  const created = entry.createdAt ?? (typeof entry.addedAt === "number" ? new Date(entry.addedAt).toISOString() : now.toISOString());
  return {
    id: entry.id ?? uid(),
    term,
    definition,
    arabic: "",
    example: "",
    pronunciation: "",
    level: "A2",
    category: "",
    tags: [],
    collection: "Legacy",
    difficult: false,
    createdAt: created,
    nextReviewAt: now.toISOString(),
    intervalDays: 0,
    repetitions: 0,
    correctReviews: 0,
    totalReviews: 0,
  };
}

/**
 * Fills in anything missing from a stored record so an older save still loads.
 * The legacy word list is merged in (never deleted) so words added before this
 * version keep existing.
 */
export function normalizeLearningState(raw: unknown, legacyVocab: unknown = [], now = new Date()): LearningState {
  const stored = raw && typeof raw === "object" ? (raw as Partial<LearningState>) : {};
  const state: LearningState = {
    ...EMPTY_LEARNING_STATE,
    ...stored,
    version: 1,
    profile: { ...DEFAULT_PROFILE, ...(stored.profile ?? {}) },
    lessons: { ...(stored.lessons ?? {}) },
    grammar: { ...(stored.grammar ?? {}) },
    vocabulary: Array.isArray(stored.vocabulary) ? stored.vocabulary.map(w => ({ ...vocabularyFromLegacy(w, now), ...w })) : [],
    activities: Array.isArray(stored.activities) ? stored.activities : [],
    writing: Array.isArray(stored.writing) ? stored.writing : [],
    assessments: Array.isArray(stored.assessments) ? stored.assessments : [],
    examAttempts: Array.isArray(stored.examAttempts) ? stored.examAttempts : [],
    examTargets: { ...DEFAULT_EXAM_TARGETS, ...(stored.examTargets ?? {}) },
    savedSounds: Array.isArray(stored.savedSounds) ? stored.savedSounds : [],
    assistantMessages: Array.isArray(stored.assistantMessages) ? stored.assistantMessages : [],
    companionEvents: Array.isArray(stored.companionEvents) ? stored.companionEvents : [],
    lessonEvidence: Array.isArray(stored.lessonEvidence) ? stored.lessonEvidence : [],
    lessonNotes: { ...(stored.lessonNotes ?? {}) },
    lessonOverrides: { ...(stored.lessonOverrides ?? {}) },
    favoriteLessons: Array.isArray(stored.favoriteLessons) ? stored.favoriteLessons : [],
    recentLessons: Array.isArray(stored.recentLessons) ? stored.recentLessons : [],
    reviewRecords: Array.isArray(stored.reviewRecords) ? stored.reviewRecords : [],
    reviewSettings: { dailyLimit: Math.max(1, Math.min(100, stored.reviewSettings?.dailyLimit ?? 20)) },
    errors: Array.isArray(stored.errors) ? stored.errors : [],
    resources: Array.isArray(stored.resources) ? stored.resources : [],
    customLessons: Array.isArray(stored.customLessons) ? stored.customLessons : [],
    hiddenLessons: Array.isArray(stored.hiddenLessons) ? stored.hiddenLessons : [],
    deletedVocabularyIds: Array.isArray(stored.deletedVocabularyIds) ? stored.deletedVocabularyIds : [],
    pronunciationNotes: Array.isArray(stored.pronunciationNotes) ? stored.pronunciationNotes : [],
  };

  const seen = new Set(state.vocabulary.map((w) => w.term.trim().toLowerCase()));
  const merged = Array.isArray(legacyVocab) ? (legacyVocab as LegacyVocabEntry[]) : [];
  for (const entry of merged) {
    const card = vocabularyFromLegacy(entry, now);
    if (!card || state.deletedVocabularyIds.includes(card.id) || seen.has(card.term.toLowerCase())) continue;
    seen.add(card.term.toLowerCase());
    state.vocabulary.push(card);
  }

  return state;
}

/* ============================================================
   Hook
   ============================================================ */

/**
 * The learner's saved record: lesson progress, grammar status, vocabulary with
 * review schedule, activity history, writing, assessments and exam attempts.
 */
export function useLearningState() {
  const [state, setState] = useState<LearningState>(EMPTY_LEARNING_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [legacyVocab] = useLocalState<LegacyVocabEntry[]>(KEYS.vocab, []);

  const read = useCallback(() => {
    try {
      const raw = localStorage.getItem(ENGLISH_KEYS.learning);
      const legacyRaw = localStorage.getItem(KEYS.vocab);
      const legacy = legacyRaw ? (JSON.parse(legacyRaw) as LegacyVocabEntry[]) : [];
      setState(normalizeLearningState(raw ? JSON.parse(raw) : null, legacy));
    } catch {
      /* Keep current state when storage is unavailable. */
    }
  }, []);

  useEffect(() => {
    read();
    window.addEventListener("violet-storage", read);
    window.addEventListener("storage", read);
    setHydrated(true);
    return () => {
      window.removeEventListener("violet-storage", read);
      window.removeEventListener("storage", read);
    };
  }, [read]);

  const update = useCallback(
    (action: SetStateAction<LearningState>) => {
      let current = state;
      try {
        const raw = localStorage.getItem(ENGLISH_KEYS.learning);
        const legacyRaw = localStorage.getItem(KEYS.vocab);
        const legacy = legacyRaw ? (JSON.parse(legacyRaw) as LegacyVocabEntry[]) : [];
        if (raw != null) current = normalizeLearningState(JSON.parse(raw), legacy);
      } catch {
        /* Fall back to in-memory state. */
      }
      const next = typeof action === "function" ? (action as (v: LearningState) => LearningState)(current) : action;
      localStorage.setItem(ENGLISH_KEYS.learning, JSON.stringify(next));
      setState(next);
      window.dispatchEvent(new Event("violet-storage"));
    },
    [state],
  );

  const reset = useCallback(() => update(EMPTY_LEARNING_STATE), [update]);

  return { state, update, reset, hydrated } as const;
}

/* ============================================================
   Mutations — each one returns the next record, so they compose
   ============================================================ */

export function recordLessonResult(
  state: LearningState,
  lessonId: string,
  result: { score: number; completed: boolean },
  now = new Date(),
): LearningState {
  const previous: LessonRecord = state.lessons[lessonId] ?? { lessonId, status: "not-started" };
  const status: LessonRecord["status"] = result.completed ? "completed" : "learning";
  const record: LessonRecord = {
    lessonId,
    status: previous.status === "completed" ? "completed" : status,
    startedAt: previous.startedAt ?? now.toISOString(),
    completedAt: result.completed ? now.toISOString() : previous.completedAt,
    score: result.completed ? Math.max(previous.score ?? 0, result.score) : previous.score,
  };
  return { ...state, lessons: { ...state.lessons, [lessonId]: record } };
}

export function recordGrammarAttempt(
  state: LearningState,
  topicId: string,
  result: { score: number; attempts?: number },
  now = new Date(),
): LearningState {
  const previous: GrammarRecord = state.grammar[topicId] ?? {
    topicId,
    status: "not-started",
    attempts: 0,
    updatedAt: now.toISOString(),
  };
  const attempts = previous.attempts + (result.attempts ?? 1);
  const bestScore = Math.max(previous.bestScore ?? 0, result.score);
  const status: GrammarStatus = result.score >= 80 ? "mastered" : result.score >= 50 ? "learning" : "needs-revision";
  return {
    ...state,
    grammar: {
      ...state.grammar,
      [topicId]: {
        topicId,
        status: previous.status === "mastered" && status !== "mastered" ? "mastered" : status,
        attempts,
        lastScore: result.score,
        bestScore,
        updatedAt: now.toISOString(),
      },
    },
  };
}

export function addVocabularyWord(
  state: LearningState,
  input: { term: string; definition: string; level?: CefrLevel; collection?: string; example?: string; arabic?: string; pronunciation?: string; category?: string; tags?: string[]; difficult?: boolean },
  now = new Date(),
): LearningState {
  const term = input.term.trim();
  if (!term) return state;
  const exists = state.vocabulary.some((w) => w.term.toLowerCase() === term.toLowerCase());
  if (exists) return state;
  const word: VocabularyWord = {
    id: uid(),
    term,
    definition: input.definition.trim(),
    arabic: input.arabic?.trim() ?? "",
    example: input.example?.trim() ?? "",
    pronunciation: input.pronunciation?.trim() ?? "",
    level: input.level ?? "A2",
    category: input.category?.trim() ?? "",
    tags: input.tags ?? [],
    collection: input.collection?.trim() || "My words",
    difficult: input.difficult ?? false,
    createdAt: now.toISOString(),
    nextReviewAt: now.toISOString(),
    intervalDays: 0,
    repetitions: 0,
    correctReviews: 0,
    totalReviews: 0,
  };
  return { ...state, vocabulary: [word, ...state.vocabulary] };
}

export function reviewVocabulary(state: LearningState, wordId: string, quality: ReviewQuality, now = new Date()): LearningState {
  return { ...state, vocabulary: state.vocabulary.map((w) => (w.id === wordId ? applyReview(w, quality, now) : w)) };
}

export function reviewWithHistory(state: LearningState, wordId: string, quality: ReviewQuality, response: string, now = new Date()): LearningState {
  const word = state.vocabulary.find((w) => w.id === wordId);
  if (!word) return state;
  const reviewed = applyReview(word, quality, now);
  return { ...state, vocabulary: state.vocabulary.map((w) => w.id === wordId ? reviewed : w), reviewRecords: [{ id: uid(), itemId: wordId, reviewedAt: now.toISOString(), response, difficulty: quality, outcome: quality === "again" ? "retry" : "recalled", nextReviewAt: reviewed.nextReviewAt }, ...state.reviewRecords] };
}

export function recordLessonEvidence(state: LearningState, evidence: LessonEvidence): LearningState {
  const prior = state.lessons[evidence.lessonId];
  const completed = evidence.kind === "assessed";
  return { ...state,
    lessonEvidence: [evidence, ...state.lessonEvidence],
    recentLessons: [evidence.lessonId, ...state.recentLessons.filter((id) => id !== evidence.lessonId)].slice(0, 12),
    lessons: { ...state.lessons, [evidence.lessonId]: {
      lessonId: evidence.lessonId,
      status: prior?.status === "completed" || completed ? "completed" : "learning",
      startedAt: prior?.startedAt ?? evidence.createdAt,
      ...(completed ? { completedAt: evidence.createdAt } : prior?.completedAt ? { completedAt: prior.completedAt } : {}),
      ...(evidence.score !== undefined ? { score: Math.max(prior?.score ?? 0, evidence.score) } : prior?.score !== undefined ? { score: prior.score } : {}),
    } },
  };
}

export function removeVocabulary(state: LearningState, wordId: string): LearningState {
  return { ...state, vocabulary: state.vocabulary.filter((w) => w.id !== wordId), deletedVocabularyIds: [...new Set([...state.deletedVocabularyIds, wordId])] };
}

export function logActivity(state: LearningState, activity: ActivityRecord): LearningState {
  return { ...state, activities: [activity, ...state.activities].slice(0, 500) };
}

/** Save the completed workout and its writing document together. */
export function recordWorkout(state: LearningState, activity: ActivityRecord, writing?: WritingEntry): LearningState {
  return logActivity(writing ? saveWritingEntry(state, writing) : state, activity);
}

export function completeImmersion(state: LearningState, resourceId: string, now = new Date()): LearningState {
  const resource = state.resources.find((r) => r.id === resourceId);
  if (!resource || resource.completed) return state;
  return logActivity({ ...state, resources: state.resources.map((r) => r.id === resourceId ? { ...r, completed: true } : r) }, {
    id: uid(), skill: resource.type === "Reading" || resource.type === "Article" ? "reading" : resource.type === "Speaking" || resource.type === "Shadowing" ? "speaking" : "listening",
    level: resource.level, title: resource.title, minutes: resource.minutes, resourceId, completedAt: now.toISOString(), notes: resource.notes,
  });
}

export function workoutHistory(state: LearningState, skill: ActivityRecord["skill"]): ActivityRecord[] {
  return state.activities.filter((activity) => activity.skill === skill);
}

export function scoreWorkout(questions: { id: string; correctIndex: number }[], answers: Record<string, number>): number {
  if (!questions.length) return 0;
  return Math.round(100 * questions.filter((question) => answers[question.id] === question.correctIndex).length / questions.length);
}

export function saveWritingEntry(state: LearningState, entry: WritingEntry): LearningState {
  const exists = state.writing.some((w) => w.id === entry.id);
  return { ...state, writing: exists ? state.writing.map((w) => (w.id === entry.id ? entry : w)) : [entry, ...state.writing] };
}

export function addWritingRevision(state: LearningState, entryId: string, revision: WritingRevision): LearningState {
  return {
    ...state,
    writing: state.writing.map((w) =>
      w.id === entryId ? { ...w, content: revision.content, updatedAt: revision.savedAt, revisions: [revision, ...w.revisions] } : w,
    ),
  };
}

export function recordAssessment(state: LearningState, attempt: AssessmentAttempt): LearningState {
  return { ...state, assessments: [attempt, ...state.assessments].slice(0, 200) };
}

export function recordExamAttempt(state: LearningState, attempt: ExamAttempt): LearningState {
  return { ...state, examAttempts: [attempt, ...state.examAttempts].slice(0, 200) };
}

export function toggleSavedSound(state: LearningState, soundId: string): LearningState {
  const saved = state.savedSounds.includes(soundId);
  return { ...state, savedSounds: saved ? state.savedSounds.filter((s) => s !== soundId) : [...state.savedSounds, soundId] };
}

export function appendAssistantMessages(state: LearningState, messages: AssistantMessage[]): LearningState {
  return { ...state, assistantMessages: [...state.assistantMessages, ...messages].slice(-200) };
}

export function pushCompanionEvent(state: LearningState, message: string, now = new Date()): LearningState {
  const event: CompanionEvent = { id: uid(), message, createdAt: now.toISOString(), read: false };
  return { ...state, companionEvents: [event, ...state.companionEvents].slice(0, 100) };
}

/* ============================================================
   Derived metrics — always computed from saved records
   ============================================================ */

const DAY_MS = 86_400_000;

export function minutesThisWeek(state: LearningState, now = new Date()): number {
  const cutoff = now.getTime() - 7 * DAY_MS;
  return state.activities.filter((a) => Date.parse(a.completedAt) >= cutoff).reduce((total, a) => total + a.minutes, 0);
}

export function skillMinutes(state: LearningState, now = new Date()): Record<string, number> {
  const cutoff = now.getTime() - 7 * DAY_MS;
  const totals: Record<string, number> = {};
  for (const skill of SKILL_AREAS) totals[skill] = 0;
  for (const activity of state.activities) {
    if (Date.parse(activity.completedAt) < cutoff) continue;
    totals[activity.skill] = (totals[activity.skill] ?? 0) + activity.minutes;
  }
  return totals;
}

/** Consecutive days ending today (or yesterday) that contain saved learning. */
export function currentStreak(state: LearningState, now = new Date()): number {
  const days = new Set<string>();
  for (const a of state.activities) days.add(localDate(new Date(a.completedAt)));
  for (const record of Object.values(state.lessons)) {
    if (record.completedAt) days.add(localDate(new Date(record.completedAt)));
  }
  if (!days.size) return 0;
  let streak = 0;
  const cursor = new Date(now.getTime());
  if (!days.has(localDate(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (days.has(localDate(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function lessonProgress(state: LearningState, lessonIds: string[]) {
  const completed = lessonIds.filter((id) => state.lessons[id]?.status === "completed").length;
  const started = lessonIds.filter((id) => state.lessons[id]).length;
  return { completed, started, total: lessonIds.length, percent: lessonIds.length ? Math.round((completed / lessonIds.length) * 100) : 0 };
}

export function grammarCounts(state: LearningState) {
  const records = Object.values(state.grammar);
  return {
    mastered: records.filter((r) => r.status === "mastered").length,
    needsRevision: records.filter((r) => r.status === "needs-revision").length,
    learning: records.filter((r) => r.status === "learning").length,
    touched: records.length,
  };
}

export function dueVocabulary(state: LearningState, now = new Date()): VocabularyWord[] {
  return state.vocabulary.filter((w) => isDue(w, now));
}

export function latestAssessmentForLevel(state: LearningState, level: CefrLevel): AssessmentAttempt | undefined {
  return state.assessments.find((a) => a.level === level && a.assessmentId === `assessment-${level.toLowerCase()}`);
}

/** The exact context shape the English Assistant server function expects. */
export function assistantLearningContext(state: LearningState, now = new Date()) {
  const grammar = grammarCounts(state);
  return {
    dailyTargetMinutes: state.profile.dailyTargetMinutes,
    weeklyTargetMinutes: state.profile.weeklyTargetMinutes,
    weeklyMinutes: minutesThisWeek(state, now),
    currentStreak: currentStreak(state, now),
    vocabularyTotal: state.vocabulary.length,
    vocabularyDue: dueVocabulary(state, now).length,
    grammarMastered: grammar.mastered,
    grammarNeedsRevision: grammar.needsRevision,
    recentActivities: state.activities.slice(0, 6).map((a) => `${a.skill} · ${a.title} · ${a.minutes} min`),
    skillMinutes: skillMinutes(state, now),
  };
}

export function levelOrder(level: CefrLevel): number {
  return CEFR_LEVELS.indexOf(level);
}
