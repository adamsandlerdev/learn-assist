import { ResearchEvent } from "../types";

type Phase = "idle" | "active" | "done";

interface PhaseState {
  gather: Phase;
  judge: Phase;
  write: Phase;
}

function derivePhases(events: ResearchEvent[]): PhaseState {
  const types = events.map((e) => e.type);
  const hasJudgment = types.includes("judgment");
  const hasReport = types.includes("report");
  const hasManagerDone = types.includes("manager_done");
  const hasAnyTool = types.some((t) => t === "tool_call" || t === "tool_result");

  const judgeActive =
    hasJudgment ||
    (hasManagerDone &&
      events.some(
        (e) => e.type === "status" && e.message?.toLowerCase().includes("evaluat")
      ));

  const writeActive =
    hasReport ||
    events.some((e) => e.type === "status" && e.message?.toLowerCase().includes("analyst"));

  return {
    gather: hasManagerDone || hasJudgment ? "done" : hasAnyTool ? "active" : "idle",
    judge: hasReport ? "done" : judgeActive ? "active" : "idle",
    write: hasReport ? "done" : writeActive ? "active" : "idle",
  };
}

const MODULES = [
  {
    key: "gather" as const,
    num: 1,
    title: "Source Discovery",
    desc: "Finding and reading relevant material across the web",
    icon: "🔍",
  },
  {
    key: "judge" as const,
    num: 2,
    title: "Quality Review",
    desc: "Evaluating source reliability and coverage",
    icon: "✅",
  },
  {
    key: "write" as const,
    num: 3,
    title: "Lesson Assembly",
    desc: "Structuring findings into your lesson",
    icon: "📝",
  },
];

function moduleClass(phase: Phase) {
  if (phase === "active") return "module-active";
  if (phase === "done") return "module-done";
  return "module-idle";
}

export function getProgress(events: ResearchEvent[]): number {
  const phases = derivePhases(events);
  const done = [phases.gather, phases.judge, phases.write].filter((p) => p === "done").length;
  const active = [phases.gather, phases.judge, phases.write].filter((p) => p === "active").length;
  return Math.round(((done + active * 0.5) / 3) * 100);
}

export default function LessonModules({ events }: { events: ResearchEvent[] }) {
  const phases = derivePhases(events);
  const completedCount = [phases.gather, phases.judge, phases.write].filter(
    (p) => p === "done"
  ).length;
  const progress = Math.round((completedCount / 3) * 100);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <div className="relative w-14 h-14 flex-none">
          <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
            <circle cx="28" cy="28" r="24" fill="none" stroke="#2a2a5a" strokeWidth="4" />
            <circle
              cx="28" cy="28" r="24" fill="none"
              stroke="#8B5CF6" strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${progress * 1.508} 150.8`}
              className="transition-all duration-700"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-fg">
            {progress}%
          </span>
        </div>
        <div>
          <p className="text-sm font-semibold text-fg">Building your lesson</p>
          <p className="text-xs text-fg-dim mt-0.5">
            {completedCount} of 3 modules complete
          </p>
        </div>
      </div>

      <div className="space-y-2">
        {MODULES.map((mod) => {
          const phase = phases[mod.key];
          return (
            <div key={mod.key} className={`module-item ${moduleClass(phase)}`}>
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-none ${
                  phase === "done"
                    ? "bg-accent-lime/20"
                    : phase === "active"
                    ? "bg-accent-violet/20 animate-pulse-glow"
                    : "bg-surface-hover"
                }`}
              >
                {phase === "done" ? "✓" : mod.icon}
              </div>
              <div className="min-w-0">
                <p className={`text-sm font-medium ${
                  phase === "active" ? "text-accent-violet" : phase === "done" ? "text-accent-lime" : "text-fg-muted"
                }`}>
                  Module {mod.num}: {mod.title}
                </p>
                <p className="text-[11px] text-fg-dim mt-0.5 leading-snug">{mod.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
