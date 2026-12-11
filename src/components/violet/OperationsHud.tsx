import { Button } from "@/components/ui/button";
import { DEFAULT_PROFILE, KEYS, dailyTaskSnapshot, projectSnapshot, useLocalState, type OperatorProfile, type PersonalProject } from "@/lib/violet-store";
import { useAcademicTasks } from "./AcademicWorkspace";
import { Panel, ProgressRing, Stat } from "./HUD";

export function OperationsHud({
  onOpenTasks,
  onOpenProjects,
}: {
  onOpenTasks?: () => void;
  onOpenProjects?: () => void;
}) {
  const [tasks] = useAcademicTasks();
  const [projects] = useLocalState<PersonalProject[]>(KEYS.projects, []);
  const [profile] = useLocalState<OperatorProfile>(KEYS.profile, DEFAULT_PROFILE);
  const year = profile.targetYear || 2029;
  const daily = dailyTaskSnapshot(tasks);
  const tracked = projectSnapshot(projects, year);

  return (
    <Panel tag="HUD // LIVE" title="Command Rings" accent="violet">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
          <ProgressRing value={daily.pct} label="Daily Tasks" caption={`${daily.done}/${daily.total}`} accent="pink" />
          <div className="space-y-3">
            <Stat label="Completed today" value={`${daily.done}/${daily.total}`} accent="pink" />
            <Stat label="Still open" value={daily.open} />
            {onOpenTasks && <Button variant="outline" onClick={onOpenTasks}>Open daily tasks</Button>}
          </div>
        </div>
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
          <ProgressRing value={tracked.pct} label={`${year} Projects`} caption={`${tracked.done}/${tracked.total}`} accent="blue" />
          <div className="space-y-3">
            <Stat label={`${year} completed`} value={`${tracked.done}/${tracked.total}`} accent="blue" />
            <Stat label="Still open" value={tracked.open} />
            {onOpenProjects && <Button variant="outline" onClick={onOpenProjects}>Open {year} projects</Button>}
          </div>
        </div>
      </div>
    </Panel>
  );
}
