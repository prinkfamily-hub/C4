import type { CustomLesson, LearningState, VocabularyWord, PronunciationNote } from './english-types';

export function saveCustomLesson(state: LearningState, lesson: CustomLesson): LearningState {
  if (!lesson.title.trim() || !lesson.objective.trim() || !lesson.explanation.trim() || !lesson.activity.trim()) throw new Error('Complete the lesson title, objective, explanation, and task.');
  if (!Number.isInteger(lesson.minutes) || lesson.minutes < 1 || lesson.minutes > 600) throw new Error('Lesson time must be 1–600 whole minutes.');
  for (const q of lesson.questions) if (q.options.length < 2 || q.correctIndex < 0 || q.correctIndex >= q.options.length) throw new Error('Choose a valid correct answer.');
  return { ...state, customLessons: [lesson, ...state.customLessons.filter(l => l.id !== lesson.id)], hiddenLessons: state.hiddenLessons.filter(id => id !== lesson.id) };
}

export function editVocabulary(state: LearningState, id: string, patch: Pick<VocabularyWord, 'term'|'definition'|'arabic'|'example'|'pronunciation'|'level'|'category'|'collection'|'tags'|'difficult'>): LearningState {
  if (!patch.term.trim() || !patch.definition.trim()) throw new Error('Enter a word and its definition.');
  if (state.vocabulary.some(w => w.id !== id && w.term.toLowerCase() === patch.term.trim().toLowerCase())) throw new Error('That word is already in your vault.');
  return { ...state, vocabulary: state.vocabulary.map(w => w.id === id ? { ...w, ...patch, term: patch.term.trim(), definition: patch.definition.trim() } : w) };
}

export function savePronunciationNote(state: LearningState, note: PronunciationNote): LearningState {
  if (!note.term.trim()) throw new Error('Enter a word, sound, or phrase.');
  return { ...state, pronunciationNotes: [note, ...state.pronunciationNotes.filter(n => n.id !== note.id)] };
}

export function reviewPronunciationNote(state: LearningState, id: string, response: string, quality: 'again'|'hard'|'good'|'easy', now = new Date()): LearningState {
  const note = state.pronunciationNotes.find(n => n.id === id);
  if (!note || !response.trim()) throw new Error('Write your reflection before recording this review.');
  const days = quality === 'again' ? 0 : quality === 'hard' ? 1 : quality === 'easy' ? 7 : 3;
  const next = new Date(now); next.setDate(next.getDate() + days);
  return { ...state, pronunciationNotes: state.pronunciationNotes.map(n => n.id === id ? { ...n, reviews: n.reviews + 1, nextReviewAt: next.toISOString() } : n), reviewRecords: [{ id: crypto.randomUUID(), itemId: id, reviewedAt: now.toISOString(), response: response.trim(), difficulty: quality, outcome: quality === 'again' ? 'retry' : 'recalled', nextReviewAt: next.toISOString() }, ...state.reviewRecords] };
}

export function validExamScore(exam: 'SAT English'|'IELTS', score: number) {
  return Number.isFinite(score) && (exam === 'IELTS' ? score >= 0 && score <= 9 && Number.isInteger(score * 2) : score >= 400 && score <= 1600 && score % 10 === 0);
}
