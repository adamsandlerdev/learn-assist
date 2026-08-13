import { useResearch } from "./hooks/useResearch";
import TopicCatalog from "./components/TopicCatalog";
import LessonModules, { getProgress } from "./components/LessonModules";
import ResearchNotes from "./components/ResearchNotes";
import LessonViewer from "./components/LessonViewer";

function Sidebar({ active }: { active: "home" | "lesson" }) {
  return (
    <aside className="hidden md:flex flex-col w-56 flex-none border-r border-surface-border bg-surface/80 p-5">
      <div className="flex items-center gap-2.5 mb-8">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-violet to-accent-cyan flex items-center justify-center text-white font-display font-bold text-sm">
          LA
        </div>
        <div>
          <p className="font-display font-bold text-fg text-sm leading-none">Learn Assisst</p>
          <p className="text-[10px] text-fg-dim mt-0.5">Learning platform</p>
        </div>
      </div>

      <nav className="space-y-1 flex-1">
        <SidebarLink icon="🏠" label="Explore topics" active={active === "home"} />
        <SidebarLink icon="📖" label="Current lesson" active={active === "lesson"} />
      </nav>

      <div className="mt-auto pt-4 border-t border-surface-border">
        <div className="bg-surface-raised rounded-xl p-3 border border-surface-border">
          <p className="text-[11px] text-fg-dim uppercase tracking-wide mb-2">How it works</p>
          <div className="space-y-2 text-[11px] text-fg-muted">
            <p>1. Pick a topic</p>
            <p>2. Agents build your lesson</p>
            <p>3. Study the structured guide</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

function SidebarLink({ icon, label, active }: { icon: string; label: string; active: boolean }) {
  return (
    <div
      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-colors ${
        active
          ? "bg-accent-violet/15 text-accent-violet font-medium"
          : "text-fg-muted"
      }`}
    >
      <span>{icon}</span>
      {label}
    </div>
  );
}

function LessonBuilder({
  topic,
  events,
  isRunning,
  hasError,
}: {
  topic: string;
  events: ReturnType<typeof useResearch>["state"]["events"];
  isRunning: boolean;
  hasError: boolean;
}) {
  const progress = getProgress(events);
  const lastStatus = [...events]
    .reverse()
    .find((e) => e.type === "status" || e.type === "tool_call");

  const statusLabel =
    lastStatus?.type === "tool_call"
      ? `Searching the web…`
      : lastStatus?.message ?? "Preparing your lesson…";

  return (
    <div className="animate-fade-in space-y-6">
      {/* Lesson header bar */}
      <div className="flex items-center gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-fg-dim uppercase tracking-wide mb-1">Current lesson</p>
          <h2 className="font-display text-xl font-bold text-fg truncate">{topic}</h2>
        </div>
        {isRunning && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-accent-violet/10 border border-accent-violet/20 rounded-full">
            <span className="w-2 h-2 rounded-full bg-accent-violet animate-pulse" />
            <span className="text-xs text-accent-violet font-medium">{progress}%</span>
          </div>
        )}
      </div>

      {/* 3-column lesson builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Modules */}
        <div className="lg:col-span-4 bg-surface-raised border border-surface-border rounded-2xl p-5">
          <p className="text-[11px] font-semibold text-fg-dim uppercase tracking-widest mb-4">
            Lesson outline
          </p>
          <LessonModules events={events} />
        </div>

        {/* Center preview */}
        <div className="lg:col-span-4 bg-surface-raised border border-surface-border rounded-2xl p-6 flex flex-col items-center justify-center min-h-[280px] text-center">
          {isRunning ? (
            <>
              <div className="w-16 h-16 rounded-2xl bg-accent-violet/10 border border-accent-violet/20 flex items-center justify-center mb-4 animate-pulse-glow">
                <span className="text-3xl">📚</span>
              </div>
              <p className="font-display font-semibold text-fg mb-1">Lesson in progress</p>
              <p className="text-sm text-fg-muted max-w-[200px]">{statusLabel}</p>
              <div className="mt-5 w-full max-w-[200px] h-1 bg-surface rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-accent-violet to-accent-cyan rounded-full transition-all duration-700"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </>
          ) : hasError ? (
            <>
              <div className="w-16 h-16 rounded-2xl bg-accent-pink/10 flex items-center justify-center mb-4">
                <span className="text-3xl">⚠️</span>
              </div>
              <p className="font-display font-semibold text-accent-pink mb-1">Lesson failed</p>
              <p className="text-sm text-fg-muted">Check your API keys and try again.</p>
            </>
          ) : null}
        </div>

        {/* Research notes */}
        <div className="lg:col-span-4 bg-surface-raised border border-surface-border rounded-2xl p-5">
          <p className="text-[11px] font-semibold text-fg-dim uppercase tracking-widest mb-4">
            Research notes
          </p>
          <ResearchNotes events={events} />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const { state, runResearch, reset } = useResearch();
  const isIdle = state.phase === "idle";
  const isRunning = state.phase === "running";
  const isDone = state.phase === "done";
  const hasError = state.phase === "error";
  const inLesson = isRunning || isDone || hasError;

  return (
    <div className="min-h-screen flex">
      <Sidebar active={inLesson ? "lesson" : "home"} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 border-b border-surface-border">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent-violet to-accent-cyan flex items-center justify-center text-white font-display font-bold text-[10px]">
              LA
            </div>
            <span className="font-display font-bold text-fg text-sm">Learn Assisst</span>
          </div>
          {isDone && (
            <button onClick={reset} className="text-xs text-fg-muted hover:text-fg">
              New topic
            </button>
          )}
        </header>

        {/* Desktop top bar when in lesson */}
        {inLesson && (
          <header className="hidden md:flex items-center justify-between px-8 py-4 border-b border-surface-border">
            <button
              onClick={reset}
              className="flex items-center gap-2 text-sm text-fg-muted hover:text-fg transition-colors"
            >
              ← Back to topics
            </button>
            {isDone && (
              <button
                onClick={reset}
                className="px-4 py-2 bg-accent-violet hover:bg-accent-violet/90 text-white text-sm font-medium rounded-xl transition-colors"
              >
                Explore another topic
              </button>
            )}
          </header>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {isIdle && (
            <TopicCatalog onSelect={runResearch} disabled={false} />
          )}

          {inLesson && !isDone && (
            <LessonBuilder
              topic={state.topic ?? "Untitled lesson"}
              events={state.events}
              isRunning={isRunning}
              hasError={hasError}
            />
          )}

          {isDone && state.report && (
            <LessonViewer
              content={state.report}
              sources={state.sources}
              topic={state.topic ?? "Your lesson"}
            />
          )}
        </main>
      </div>
    </div>
  );
}
