import { ArrowRight, BookOpen, RotateCcw, Headphones } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ALL_LESSONS } from '@/lib/english-content';
import { SKILL_AREAS } from '@/lib/english-types';
import { dueVocabulary, minutesThisWeek, skillMinutes, useLearningState } from '@/lib/english-store';
import { nextLearningTask } from '@/lib/learning-engine';
import { NeonBar } from './HUD';
import { OperationsHud } from './OperationsHud';
import type { SectionId } from './Sidebar';
export function EnglishCommandCenter({ onNavigate, onLesson }: { onNavigate: (id: SectionId) => void; onLesson: (id: string) => void }) {
  const { state, hydrated } = useLearningState();
  const next = nextLearningTask(state);
  const weekly = minutesThisWeek(state);
  const minutes = skillMinutes(state);
  const recent = state.recentLessons.map(id => ALL_LESSONS.find(l => l.id === id)).find(Boolean);
  const latest = state.activities[0];
  const due = dueVocabulary(state).length;
  const goNext = () => next.lessonId ? onLesson(next.lessonId) : onNavigate(next.view);
  if (!hydrated) return <p role="status">Opening your learning record…</p>;
  return <section aria-label="English Command Center" className="space-y-7">
    <OperationsHud onOpenTasks={() => onNavigate('tasks')} onOpenProjects={() => onNavigate('projects')} />
    <div className="border-b border-border pb-6"><p className="text-xs text-neon-pink">VIOLET NEXUS / LEARNING BRIEFING</p><h2 className="mt-3 font-display text-2xl neon-text">Your next chapter starts here.</h2><div className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-4">{[['Current learning level', state.profile.currentLevel], ['Target level', state.profile.targetLevel], ['Daily learning target', `${state.profile.dailyTargetMinutes} min`], ['Weekly recorded time', `${weekly} min`]].map(([label, value]) => <div key={label}><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 font-mono text-2xl text-neon-blue">{value}</p></div>)}</div><p className="mt-4 text-xs text-muted-foreground">Learning level estimate · General American English</p></div>
    <div className="space-y-3"><div className="flex flex-wrap justify-between gap-2"><h3 className="text-sm text-neon-pink">Weekly learning progress</h3><span className="font-mono text-sm">{weekly} / {state.profile.weeklyTargetMinutes} min</span></div><NeonBar value={weekly} max={Math.max(1,state.profile.weeklyTargetMinutes)} accent="blue"/>{!weekly && <p className="text-sm text-muted-foreground">No practice time recorded in the past seven days.</p>}</div>
    <div className="border-y border-border py-5"><p className="text-xs text-neon-pink">NEXT RECOMMENDED ACTIVITY</p><h3 className="mt-3 text-lg">{next.title}</h3><p className="mt-3 text-sm text-muted-foreground">{next.reason}</p><Button className="mt-4" onClick={goNext}><ArrowRight/>Continue learning</Button></div>
    <div className="grid gap-6 sm:grid-cols-2"><div className="space-y-3"><h3 className="text-sm text-neon-blue">Continue Learning</h3>{recent ? <><p className="text-base">{state.lessonOverrides[recent.id]?.title ?? recent.title}</p><p className="text-sm text-muted-foreground">{recent.level} · {recent.skill} · Last opened lesson</p><Button variant="outline" onClick={() => onLesson(recent.id)}><BookOpen/>Resume lesson</Button></> : <><p className="text-sm text-muted-foreground">No lesson opened yet.</p><Button variant="outline" onClick={() => onNavigate('path')}><BookOpen/>Open Learning Path</Button></>}</div><div className="space-y-3"><h3 className="text-sm text-neon-pink">Vocabulary review reminder</h3><p className="font-mono text-2xl">{due} due</p><p className="text-sm text-muted-foreground">{state.vocabulary.length ? `${state.vocabulary.length} words in your vault.` : 'Your vocabulary vault is empty.'}</p><Button variant="outline" onClick={() => onNavigate('vocabulary')}><RotateCcw/>{due ? 'Review vocabulary' : 'Open Vocabulary Vault'}</Button></div></div>
    <div className="space-y-3 border-t border-border pt-5"><h3 className="text-sm text-neon-blue">Current learning activity</h3>{latest ? <><p>{latest.title}</p><p className="text-sm text-muted-foreground">Latest saved activity · {latest.skill} · {latest.minutes} min · {new Date(latest.completedAt).toLocaleDateString()}</p></> : <p className="text-sm text-muted-foreground">No completed activity recorded yet.</p>}<Button variant="outline" onClick={() => onNavigate(latest?.skill ?? 'listening')}><Headphones/>Open practice</Button></div>
    <div className="space-y-3 border-t border-border pt-5"><h3 className="text-sm text-neon-pink">Skill overview</h3><div className="grid gap-x-6 sm:grid-cols-2">{SKILL_AREAS.map(skill => { const checks = state.lessonEvidence.filter(e => e.kind === 'assessed' && ALL_LESSONS.find(l => l.id === e.lessonId)?.skill === skill).length; return <div key={skill} className="flex items-center justify-between gap-3 border-b border-border py-3 text-sm"><span className="capitalize">{skill}</span><span className="font-mono text-neon-blue">{skill === 'grammar' ? `${checks} lesson checks` : skill === 'vocabulary' ? `${state.reviewRecords.length} saved reviews` : `${minutes[skill] ?? 0} min / 7 days`}</span></div>; })}</div></div>
  </section>;
}
