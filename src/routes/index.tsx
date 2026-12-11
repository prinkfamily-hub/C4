import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BootSequence } from "@/components/violet/BootSequence";
import { CityBackground } from "@/components/violet/CityBackground";
import { VioletCompanion } from "@/components/violet/VioletCompanion";
import { CursorGlow } from "@/components/violet/CursorGlow";
import { Sidebar, type SectionId } from "@/components/violet/Sidebar";
import { BackupControls } from "@/components/violet/BackupControls";
import { LiveTicker } from "@/components/violet/LiveTicker";
import { EnglishAcademy, type AcademyView } from '@/components/violet/EnglishAcademy';
import { EnglishWorkouts, type WorkoutSkill } from '@/components/violet/EnglishWorkouts';
import { EnglishCommandCenter } from '@/components/violet/EnglishCommandCenter';
import { EnglishAssistant } from '@/components/violet/EnglishAssistant';
import { DailyTasksSection, ProjectsSection } from '@/components/violet/sections';
import { SettingsPanel } from '@/components/violet/SettingsPanel';
import { ACADEMY_SECTIONS, HQ_SECTIONS } from '@/components/violet/Sidebar';

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VIOLET NEXUS — English Academy & Personal Headquarters" },
      {
        name: "description",
        content:
          "VIOLET NEXUS combines an A2–C1 English learning path, skill practice, revision, and saved assessments with a personal academic command center.",
      },
      { property: "og:title", content: "VIOLET NEXUS — English Academy & Personal Headquarters" },
      {
        property: "og:description",
        content: "Study English with editable lessons, evidence-based progress, vocabulary review, and saved practice results in Violet’s academic command center.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: VioletOS,
});

const WORKOUTS: readonly string[] = ['listening', 'speaking', 'reading', 'writing', 'pronunciation'];
function VioletOS() {
  const [booted, setBooted] = useState(false);
  const [active, setActive] = useState<SectionId>('overview');
  const [lesson, setLesson] = useState('');
  const navigate = (id: SectionId) => { setActive(id); setLesson(''); };
  const openLesson = (id: string) => { setLesson(id); setActive('path'); };
  const meta = [...ACADEMY_SECTIONS, ...HQ_SECTIONS].find(s => s.id === active);
  const academyNavigate = (view: AcademyView) => navigate(view === 'workouts' ? 'listening' : view);
  return <>
    <CityBackground/><CursorGlow/>
    {!booted && <BootSequence onDone={() => setBooted(true)}/>}
    {booted && <>
      <VioletCompanion/>
      <div className="fixed inset-x-0 top-0 z-20 border-b border-border bg-obsidian/90 backdrop-blur-md"><div className="mx-auto flex max-w-[1800px] items-center justify-between gap-4 px-4 py-3 text-xs"><span className="shrink-0 neon-text">VIOLET NEXUS</span><div className="hidden max-w-[50%] overflow-hidden whitespace-nowrap md:block"><LiveTicker/></div><span className="text-neon-blue">ENGLISH ACADEMY</span></div></div>
      <div className="mx-auto flex max-w-[1800px] gap-5 px-4 pb-12 pt-16 xl:pr-80">
        <Sidebar active={active} onChange={navigate}/>
        <main className="min-w-0 flex-1">
          <div className="mb-5 space-y-3 lg:hidden"><label className="block text-xs text-neon-blue">ACADEMY DESTINATION<select aria-label="Academy destination" className="mt-2 w-full rounded-sm border border-input bg-background p-3 text-sm text-foreground" value={active} onChange={e => navigate(e.target.value as SectionId)}>{[...ACADEMY_SECTIONS, ...HQ_SECTIONS].map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label><BackupControls/></div>
          <div className="mb-6 border-b border-border pb-4"><p className="text-xs text-neon-pink">A2 → C1 / PERSONAL LEARNING WORKSPACE</p><h1 className="mt-2 break-words font-display text-2xl neon-text sm:text-3xl">{meta?.label}</h1></div>
          <AnimatePresence mode="wait"><motion.div key={`${active}-${lesson}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {active === 'overview' ? <EnglishCommandCenter onNavigate={navigate} onLesson={openLesson}/> : active === 'assistant' ? <EnglishAssistant onNavigate={navigate} onLesson={openLesson}/> : active === 'tasks' ? <DailyTasksSection/> : active === 'projects' ? <ProjectsSection/> : active === 'settings' ? <SettingsPanel/> : WORKOUTS.includes(active) ? <EnglishWorkouts initialSkill={active as WorkoutSkill} standalone/> : <EnglishAcademy initialView={active as AcademyView} initialLesson={lesson} onNavigate={academyNavigate}/>}
          </motion.div></AnimatePresence>
        </main>
      </div>
    </>}
  </>;
}
