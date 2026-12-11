import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { BackupControls } from './BackupControls';
import { LayoutDashboard, BookOpen, Languages, Headphones, Mic, Library, PenLine, Volume2, Target, Brain, Layers, RotateCcw, AlertTriangle, Globe, CalendarCheck, Rocket, Settings } from 'lucide-react';

export const ACADEMY_SECTIONS = [
  { id: 'overview', label: 'English Command Center', icon: LayoutDashboard },
  { id: 'path', label: 'Learning Path', icon: Layers },
  { id: 'grammar', label: 'Grammar Lab', icon: BookOpen },
  { id: 'vocabulary', label: 'Vocabulary Vault', icon: Languages },
  { id: 'listening', label: 'Listening Station', icon: Headphones },
  { id: 'speaking', label: 'Speaking Arena', icon: Mic },
  { id: 'reading', label: 'Reading Library', icon: Library },
  { id: 'writing', label: 'Writing Studio', icon: PenLine },
  { id: 'pronunciation', label: 'Pronunciation Lab', icon: Volume2 },
  { id: 'assessments', label: 'Exam Center', icon: Target },
  { id: 'assistant', label: 'AI English Assistant', icon: Brain },
  { id: 'revision', label: 'Smart Revision', icon: RotateCcw },
  { id: 'errors', label: 'Error Notebook', icon: AlertTriangle },
  { id: 'immersion', label: 'Immersion', icon: Globe },
] as const;
export const HQ_SECTIONS = [
  { id: 'tasks', label: 'Daily Tasks', icon: CalendarCheck },
  { id: 'projects', label: '2029 Projects', icon: Rocket },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;
export type SectionId = typeof ACADEMY_SECTIONS[number]['id'] | typeof HQ_SECTIONS[number]['id'];
export function Sidebar({ active, onChange }: { active: SectionId; onChange: (id: SectionId) => void }) {
  const itemClass = (id: SectionId, divider = false) => cn('h-auto min-h-10 justify-start gap-3 whitespace-normal rounded-sm px-3 py-2 text-left text-sm tracking-normal', divider && 'mt-3 border-t border-border', active === id ? 'bg-violet-neon/15 text-violet-neon' : 'text-foreground/75 hover:bg-violet-neon/5');
  return <aside className="glass-panel sticky top-14 hidden h-[calc(100dvh-4.5rem)] w-60 shrink-0 flex-col p-3 lg:flex">
    <div className="border-b border-border px-2 pb-4"><p className="text-xs text-neon-pink">VIOLET NEXUS</p><p className="mt-1 font-display text-lg neon-text">English Academy</p><p className="mt-2 text-xs text-muted-foreground">A2 → B1 → B2 → C1</p></div>
    <nav aria-label="Academy navigation" className="mt-3 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">{ACADEMY_SECTIONS.map(({ id, label, icon: Icon }, i) => <Button key={id} variant="ghost" aria-current={active === id ? 'page' : undefined} onClick={() => onChange(id)} className={itemClass(id, i === 11)}><Icon className="h-4 w-4 shrink-0"/><span>{label}</span></Button>)}{HQ_SECTIONS.map(({ id, label, icon: Icon }, i) => <Button key={id} variant="ghost" aria-current={active === id ? 'page' : undefined} onClick={() => onChange(id)} className={itemClass(id, i === 0)}><Icon className="h-4 w-4 shrink-0"/><span>{label}</span></Button>)}</nav>
    <div className="mt-3 border-t border-border px-2 pt-3"><p className="text-xs text-neon-blue">GENERAL AMERICAN ENGLISH</p><p className="mt-1 text-xs text-muted-foreground">Saved on this browser</p><BackupControls/></div>
  </aside>;
}
