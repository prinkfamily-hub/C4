export const CEFR_LEVELS = ["A2", "B1", "B2", "C1"] as const;
export type CefrLevel = (typeof CEFR_LEVELS)[number];

export const SKILL_AREAS = [
  "grammar",
  "vocabulary",
  "listening",
  "speaking",
  "reading",
  "writing",
  "pronunciation",
] as const;
export type SkillArea = (typeof SKILL_AREAS)[number];

export type LessonStatus = "not-started" | "learning" | "completed";
export type GrammarStatus = "not-started" | "learning" | "needs-revision" | "mastered";

export interface LearningProfile {
  startingLevel: "A2";
  currentLevel: CefrLevel;
  targetLevel: "C1";
  accent: "American English";
  dailyTargetMinutes: number;
  weeklyTargetMinutes: number;
  priorities: SkillArea[];
}

export interface LessonRecord {
  lessonId: string;
  status: LessonStatus;
  startedAt?: string;
  completedAt?: string;
  score?: number;
}

export interface GrammarRecord {
  topicId: string;
  status: GrammarStatus;
  attempts: number;
  lastScore?: number;
  bestScore?: number;
  updatedAt: string;
}

export interface VocabularyWord {
  id: string;
  term: string;
  definition: string;
  arabic: string;
  example: string;
  pronunciation: string;
  level: CefrLevel;
  category: string;
  tags: string[];
  collection: string;
  difficult: boolean;
  createdAt: string;
  lastReviewedAt?: string;
  nextReviewAt: string;
  intervalDays: number;
  repetitions: number;
  correctReviews: number;
  totalReviews: number;
}

export interface ActivityRecord {
  id: string;
  skill: Exclude<SkillArea, "grammar" | "vocabulary">;
  level: CefrLevel;
  title: string;
  minutes: number;
  completedAt: string;
  score?: number;
  notes?: string;
  resourceId?: string;
  difficultExpressions?: string[];
  selfAssessment?: number;
}

export interface WritingRevision {
  id: string;
  content: string;
  savedAt: string;
  note: string;
}

export interface WritingEntry {
  id: string;
  title: string;
  level: CefrLevel;
  type: "paragraph" | "essay" | "summary" | "opinion" | "formal" | "informal" | "academic";
  prompt: string;
  content: string;
  isDraft: boolean;
  feedbackNotes: string;
  createdAt: string;
  updatedAt: string;
  revisions: WritingRevision[];
}

export interface AssessmentAttempt {
  id: string;
  assessmentId: string;
  title: string;
  level: CefrLevel;
  skill: SkillArea;
  score: number;
  maxScore: number;
  completedAt: string;
  answers: Record<string, number>;
}

export interface ExamAttempt {
  id: string;
  exam: "SAT English" | "IELTS";
  score: number;
  completedAt: string;
  notes: string;
}

export interface ExamTargets {
  "SAT English": number;
  IELTS: number;
}

export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface LearningState {
  version: 1;
  profile: LearningProfile;
  lessons: Record<string, LessonRecord>;
  grammar: Record<string, GrammarRecord>;
  vocabulary: VocabularyWord[];
  activities: ActivityRecord[];
  writing: WritingEntry[];
  assessments: AssessmentAttempt[];
  examAttempts: ExamAttempt[];
  examTargets: ExamTargets;
  savedSounds: string[];
  assistantMessages: AssistantMessage[];
  companionEvents: CompanionEvent[];
  lessonEvidence: LessonEvidence[];
  lessonNotes: Record<string, string>;
  lessonOverrides: Record<string, { title: string; objective: string; explanation: string; activity: string }>;
  favoriteLessons: string[];
  recentLessons: string[];
  reviewRecords: ReviewRecord[];
  reviewSettings: { dailyLimit: number };
  errors: EnglishError[];
  resources: ImmersionResource[];
  customLessons: CustomLesson[];
  hiddenLessons: string[];
  deletedVocabularyIds: string[];
  pronunciationNotes: PronunciationNote[];
}

export interface CustomLesson {
  id: string;
  title: string;
  level: CefrLevel;
  skill: SkillArea;
  minutes: number;
  module: string;
  unitId: string;
  unitTitle: string;
  objective: string;
  explanation: string;
  activity: string;
  questions: { id: string; prompt: string; options: string[]; correctIndex: number; explanation: string }[];
}

export interface PronunciationNote {
  id: string;
  term: string;
  ipa: string;
  category: string;
  notes: string;
  nextReviewAt: string;
  reviews: number;
}

export interface LessonEvidence {
  id: string;
  lessonId: string;
  kind: "introduced" | "practiced" | "reviewed" | "assessed";
  createdAt: string;
  score?: number;
  answers?: Record<string, number>;
  response?: string;
}

export interface ReviewRecord {
  id: string;
  itemId: string;
  reviewedAt: string;
  response: string;
  difficulty: "again" | "hard" | "good" | "easy";
  outcome: "retry" | "recalled";
  nextReviewAt: string;
}

export const ERROR_CATEGORIES = ["Grammar", "Vocabulary", "Spelling", "Pronunciation", "Sentence structure", "Listening comprehension", "Writing"] as const;
export interface EnglishError {
  id: string;
  incorrect: string;
  corrected: string;
  explanation: string;
  category: (typeof ERROR_CATEGORIES)[number];
  lessonId: string;
  createdAt: string;
  reviewedAt?: string;
}

export interface ImmersionResource {
  id: string;
  title: string;
  url: string;
  level: CefrLevel;
  type: "Listening" | "Reading" | "Video" | "Podcast" | "Article" | "Speaking" | "Shadowing";
  minutes: number;
  completed: boolean;
  notes: string;
  vocabulary: string;
  createdAt: string;
}

export interface CompanionEvent {
  id: string;
  message: string;
  createdAt: string;
  read: boolean;
}
