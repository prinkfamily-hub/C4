import { ALL_LESSONS, CURRICULUM, GRAMMAR_TOPICS, READING_PASSAGES, LISTENING_EXERCISES, SPEAKING_PROMPTS, WRITING_PROMPTS, type ExerciseQuestion } from "./english-content";
import { CEFR_LEVELS, type CefrLevel, type LearningState } from "./english-types";
import { dueVocabulary } from "./english-store";
import { localDate } from "./violet-store";
import { EXTENDED_LESSONS } from './english-extension';

export function learningLessons(state: LearningState, includeArchived = false) {
  return [...ALL_LESSONS.map(l => ({ ...l, module: 'Communication', explanation: '' })), ...EXTENDED_LESSONS, ...state.customLessons]
    .filter(l => includeArchived || !state.hiddenLessons.includes(l.id))
    .map(l => ({ ...l, ...state.lessonOverrides[l.id] }));
}

export const MASTERY_SCORE = 80;
export function lessonStage(state: LearningState, id: string) {
  const records = state.lessonEvidence.filter((e) => e.lessonId === id);
  const successful = records.filter((e) => e.kind === "assessed" && (e.score ?? -1) >= MASTERY_SCORE);
  const days = new Set(successful.map((e) => localDate(new Date(e.createdAt))));
  if (days.size >= 2) return "mastered";
  if (records.some((e) => e.kind === "assessed")) return "assessed";
  if (records.some((e) => e.kind === "reviewed")) return "reviewed";
  if (records.some((e) => e.kind === "practiced")) return "practiced";
  if (records.length || state.lessons[id]) return "introduced";
  return "not-started";
}

export function lessonWorkspace(id: string, state: LearningState) {
  const lesson = learningLessons(state, true).find((l) => l.id === id);
  if (!lesson) return null;
  const unit = CURRICULUM.find((c) => c.level === lesson.level)?.units.find((u) => u.id === lesson.unitId);
  const unitIndex = CURRICULUM.find((c) => c.level === lesson.level)?.units.findIndex((u) => u.id === lesson.unitId) ?? 0;
  const topic = GRAMMAR_TOPICS.filter((t) => t.level === lesson.level)[unitIndex];
  const reading = lesson.skill === "reading" ? READING_PASSAGES.filter((r) => r.level === lesson.level).find((r) => lesson.activity.includes(r.title)) ?? READING_PASSAGES.find((r) => r.level === lesson.level) : undefined;
  const listening = lesson.skill === "listening" ? LISTENING_EXERCISES.filter((r) => r.level === lesson.level).find((r) => lesson.activity.includes(r.title)) ?? LISTENING_EXERCISES.find((r) => r.level === lesson.level) : undefined;
  const speaking = lesson.skill === "speaking" ? SPEAKING_PROMPTS.find((r) => r.level === lesson.level) : undefined;
  const writing = lesson.skill === "writing" ? WRITING_PROMPTS.find((r) => r.level === lesson.level) : undefined;
  const vocab = VOCABULARY_SEEDS.filter((w) => w.level === lesson.level);
  const explanation = lesson.explanation || (lesson.skill === "grammar" ? topic?.explanation ?? lesson.objective
    : reading ? reading.content : listening ? listening.transcript
    : lesson.skill === "vocabulary" ? vocab.map((w) => `${w.term} (${w.partOfSpeech}) — ${w.definition}\n${w.example}\nCollocation: ${w.collocation}`).join("\n\n")
    : lesson.skill === "writing" ? "Plan your main point first. Organize supporting details into paragraphs. Use transitions only where the relationship is clear. Read the draft again to check verb forms, reference words, and register. Revise the content before editing individual sentences."
    : "Plan from keywords, not a complete script. Introduce your point, give a reason and a specific example, then close clearly. Record and replay your response, noting one point to improve. A self-rating describes confidence, not an objective language score.");
  const questions = lesson.questions.length ? lesson.questions : reading?.questions ?? listening?.questions ?? [];
  const guidedQuestions = lesson.skill === "grammar" && !lesson.explanation ? topic?.quiz ?? [] : questions.length > 1 ? questions.slice(0, 1) : [];
  const override = state.lessonOverrides[id];
  return { ...lesson, ...override, explanation: override?.explanation || explanation, topic: lesson.skill === "grammar" && !lesson.explanation ? topic : undefined, questions, guidedQuestions,
    prerequisites: unitIndex > 0 ? `Review the preceding ${lesson.level} unit and your saved mistakes. All lessons remain available.` : `Familiarity with basic ${lesson.level} vocabulary and sentence forms.`,
    examples: lesson.skill === "grammar" ? topic?.examples ?? [] : vocab.map((w) => w.example),
    mistakes: lesson.skill === "grammar" ? topic?.mistakes ?? [] : lesson.skill === "writing" ? ["Avoid unsupported claims: add a reason or example.", "Check pronoun reference and maintain a consistent register."] : ["Do not copy the model word for word; create your own response.", "Support your answer with a specific detail."],
    guidedTask: speaking?.instruction ?? writing?.prompt ?? `Use the explanation to work through an example. ${lesson.activity}`,
    unitTitle: unit?.title ?? lesson.unitTitle };
}

export const VOCABULARY_SEEDS = [
  { term: "routine", pronunciation: "/ruːˈtiːn/", partOfSpeech: "noun", definition: "a usual sequence of activities", arabic: "روتين", example: "Reviewing five words is part of my morning routine.", collocation: "daily routine", level: "A2" as const },
  { term: "arrange", pronunciation: "/əˈreɪndʒ/", partOfSpeech: "verb", definition: "to plan or organize something", arabic: "يرتب", example: "We arranged to meet after lunch.", collocation: "arrange a meeting", level: "A2" as const },
  { term: "achievement", pronunciation: "/əˈtʃiːvmənt/", partOfSpeech: "noun", definition: "something accomplished through effort", arabic: "إنجاز", example: "Finishing the course was an important achievement.", collocation: "a significant achievement", level: "B1" as const },
  { term: "confidence", pronunciation: "/ˈkɑːnfɪdəns/", partOfSpeech: "noun", definition: "belief in your ability", arabic: "ثقة", example: "Regular speaking practice helped me gain confidence.", collocation: "gain confidence (not do confidence)", level: "B1" as const },
  { term: "evidence", pronunciation: "/ˈevɪdəns/", partOfSpeech: "uncountable noun", definition: "facts or information supporting a conclusion", arabic: "أدلة", example: "The claim is not supported by enough evidence.", collocation: "provide evidence (not an evidence)", level: "B2" as const },
  { term: "concession", pronunciation: "/kənˈseʃən/", partOfSpeech: "noun", definition: "acknowledgment that part of another view is valid", arabic: "إقرار", example: "The essay makes a concession before defending its position.", collocation: "make a concession", level: "B2" as const },
  { term: "nuance", pronunciation: "/ˈnuːɑːns/", partOfSpeech: "noun", definition: "a subtle difference in meaning or expression", arabic: "فارق دقيق", example: "The summary misses an important nuance in the argument.", collocation: "capture a nuance", level: "C1" as const },
  { term: "qualify", pronunciation: "/ˈkwɑːlɪfaɪ/", partOfSpeech: "verb", definition: "to limit a statement so it is more precise", arabic: "يقيد ادعاء", example: "The writer qualifies the claim by specifying the conditions.", collocation: "qualify a claim", level: "C1" as const },
];

export function revisionLessons(state: LearningState) {
  return learningLessons(state).filter((l) => {
    const assessed = state.lessonEvidence.find((e) => e.lessonId === l.id && e.kind === "assessed");
    return assessed?.score !== undefined && assessed.score < MASTERY_SCORE;
  });
}

export function nextLearningTask(state: LearningState) {
  const weak = revisionLessons(state)[0];
  if (weak) return { view: "revision" as const, lessonId: weak.id, title: `Revise ${weak.title}`, reason: "Your latest assessed result is below 80%." };
  const words = dueVocabulary(state);
  if (words.length) return { view: "vocabulary" as const, title: `Review ${words.length} due words`, reason: "These words have reached their scheduled review date." };
  const weakAssessment = state.assessments.find(a => a.score < MASTERY_SCORE && a.assessmentId !== `checkpoint-${a.level}` && !state.assessments.some(b => b.assessmentId === a.assessmentId && Date.parse(b.completedAt) > Date.parse(a.completedAt)));
  if (weakAssessment) return { view: 'assessments' as const, title: `Review ${weakAssessment.title}`, reason: 'Your latest saved result for this assessment is below 80%.' };
  const lesson = learningLessons(state).find((l) => l.level === state.profile.currentLevel && (lessonWorkspace(l.id,state)?.questions.length ? lessonStage(state,l.id) !== 'mastered' : !state.lessonEvidence.some(e=>e.lessonId===l.id&&e.kind==='assessed')));
  return { view: lesson ? "path" as const : 'assessments' as const, ...(lesson ? { lessonId: lesson.id } : {}), title: lesson ? `Continue ${lesson.title}` : "Take a level checkpoint", reason: lesson ? "This is the next lesson needing evidence in your current curriculum." : "Your available lessons have evidence; check your level requirements." };
}

export function levelRequirements(state: LearningState, level: CefrLevel) {
  const lessons = learningLessons(state).filter((l) => l.level === level && !state.customLessons.some(c => c.id === l.id));
  const mastered = lessons.filter((l) => lessonStage(state, l.id) === "mastered").length;
  const attempts = state.assessments.filter((a) => a.level === level && a.assessmentId === `checkpoint-${level}`);
  const passed = new Set(attempts.filter((a) => a.score >= MASTERY_SCORE).map((a) => localDate(new Date(a.completedAt)))).size >= 2;
  const subjective = ["speaking", "writing", "pronunciation"].every((skill) => state.activities.some((a) => a.level === level && a.skill === skill));
  const assessed = lessons.filter((l) => state.lessonEvidence.some((e) => e.lessonId === l.id && e.kind === "assessed")).length;
  const objective = lessons.filter((l) => Boolean(lessonWorkspace(l.id, state)?.questions.length));
  const objectiveMastered = objective.every((l) => lessonStage(state, l.id) === "mastered");
  return { mastered, objectiveTotal: objective.length, total: lessons.length, assessed, passed, subjective, eligible: objectiveMastered && assessed === lessons.length && passed && subjective, nextLevel: CEFR_LEVELS[CEFR_LEVELS.indexOf(level) + 1] };
}

export function vocabularyReviewQueue(state: LearningState, now = new Date()) {
  const reviewedToday = state.reviewRecords.filter((r) => localDate(new Date(r.reviewedAt)) === localDate(now)).length;
  return dueVocabulary(state, now).slice(0, Math.max(0, state.reviewSettings.dailyLimit - reviewedToday));
}

export function checkpointQuestions(level: CefrLevel, kind: "mixed" | "grammar" | "vocabulary" | "reading" | "listening"): ExerciseQuestion[] {
  if (kind === "grammar") return [...GRAMMAR_TOPICS.filter((t) => t.level === level).flatMap((t) => t.quiz), ...EXTENDED_LESSONS.filter(l => l.level === level && l.skill === 'grammar').flatMap(l => l.questions)];
  if (kind === "vocabulary") return ALL_LESSONS.filter((l) => l.level === level && l.skill === "vocabulary").flatMap((l) => l.questions);
  if (kind === "reading") return READING_PASSAGES.filter((r) => r.level === level).flatMap((r) => r.questions);
  if (kind === "listening") return LISTENING_EXERCISES.filter((r) => r.level === level).flatMap((r) => r.questions);
  return [ ...GRAMMAR_TOPICS.filter((t) => t.level === level).flatMap((t) => t.quiz).slice(0, 4), ...ALL_LESSONS.filter((l) => l.level === level && l.skill === "vocabulary").flatMap((l) => l.questions), ...READING_PASSAGES.filter((r) => r.level === level).flatMap((r) => r.questions).slice(0, 2), ...LISTENING_EXERCISES.filter((r) => r.level === level).flatMap((r) => r.questions).slice(0, 2) ];
}

export function learningAnalytics(state: LearningState, now = new Date()) {
  const lessons = learningLessons(state);
  const recent = state.activities.filter(a => Date.parse(a.completedAt) <= now.getTime());
  const todayMinutes = recent.filter(a => localDate(new Date(a.completedAt)) === localDate(now)).reduce((sum,a)=>sum+a.minutes,0);
  const reviews = state.reviewRecords.filter(r => state.vocabulary.some(w=>w.id===r.itemId));
  const accuracy = reviews.length ? Math.round(100*reviews.filter(r=>r.outcome==='recalled').length/reviews.length) : null;
  const assessed = lessons.filter(l=>state.lessonEvidence.some(e=>e.lessonId===l.id&&e.kind==='assessed')).length;
  const skills = ['grammar','vocabulary','listening','speaking','reading','writing','pronunciation'].map(skill => {
    const scores = [...state.assessments.filter(a=>a.skill===skill&&!a.assessmentId.startsWith('checkpoint-')).map(a=>100*a.score/Math.max(1,a.maxScore)), ...state.lessonEvidence.filter(e=>e.kind==='assessed'&&e.score!==undefined&&lessons.find(l=>l.id===e.lessonId)?.skill===skill).map(e=>e.score??0), ...recent.filter(a=>a.skill===skill&&a.score!==undefined).map(a=>a.score??0)];
    return { skill, checks:scores.length, average:scores.length?Math.round(scores.reduce((s,v)=>s+v,0)/scores.length):null, selfRatings:recent.filter(a=>a.skill===skill&&a.selfAssessment!==undefined).length };
  });
  const vocabularyGrowth = state.vocabulary.filter(w=>Date.parse(w.createdAt)>=now.getTime()-7*86400000&&Date.parse(w.createdAt)<=now.getTime()).length;
  return { todayMinutes, accuracy, assessed, total:lessons.length, vocabularyGrowth, skills, mastered:lessons.filter(l=>lessonStage(state,l.id)==='mastered').length };
}
