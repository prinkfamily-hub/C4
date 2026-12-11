import { dueVocabulary, minutesThisWeek, useLearningState } from '@/lib/english-store';
export function LiveTicker() {
  const { state, hydrated } = useLearningState();
  const line = hydrated ? `${state.profile.currentLevel} → ${state.profile.targetLevel} · WEEK ${minutesThisWeek(state)} MIN · WORDS ${state.vocabulary.length} · REVIEWS DUE ${dueVocabulary(state).length}` : 'Opening learning record…';
  return <div className="animate-ticker text-muted-foreground">{line} &nbsp;·&nbsp; {line}</div>;
}
