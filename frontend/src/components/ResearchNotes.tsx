import { useEffect, useRef } from "react";
import { ResearchEvent } from "../types";

function NoteCard({ event, index }: { event: ResearchEvent; index: number }) {
  const delay = { animationDelay: `${index * 40}ms` };

  switch (event.type) {
    case "status":
      return (
        <div className="note-card note-in border-l-2 border-l-accent-violet/50" style={delay}>
          <p className="text-fg-muted text-[13px]">{event.message}</p>
        </div>
      );

    case "tool_call": {
      const query = event.args?.query ?? event.args?.url ?? "";
      const label = event.name === "search_web" ? "Searching" : "Reading page";
      return (
        <div className="note-card note-in border-l-2 border-l-accent-cyan/50" style={delay}>
          <div className="flex items-center gap-2 mb-1">
            <span className="badge bg-accent-cyan/15 text-accent-cyan">{label}</span>
          </div>
          <p className="text-fg-dim text-[12px] font-mono truncate">
            {String(query).slice(0, 80)}
          </p>
        </div>
      );
    }

    case "tool_result":
      return (
        <div className="note-card note-in border-l-2 border-l-accent-lime/50" style={delay}>
          <p className="text-fg-muted text-[13px]">
            {event.name === "search_web"
              ? `📚 Found ${event.count ?? 0} sources`
              : `📄 Read ${event.url ? new URL(event.url).hostname : "page"}`}
          </p>
        </div>
      );

    case "tool_error":
      return (
        <div className="note-card note-in border-l-2 border-l-accent-orange/50" style={delay}>
          <p className="text-accent-orange text-[13px]">
            Couldn't reach source — continuing with others
          </p>
        </div>
      );

    case "manager_done":
      return (
        <div className="note-card note-in border-l-2 border-l-accent-lime/50 bg-accent-lime/5" style={delay}>
          <p className="text-[11px] font-semibold text-accent-lime uppercase tracking-wide mb-1">
            Sources collected
          </p>
          <p className="text-fg-muted text-[13px] line-clamp-3">{event.summary}</p>
        </div>
      );

    case "judgment": {
      const pct = Math.round((event.score ?? 0) * 100);
      const tier =
        pct >= 70
          ? { border: "border-l-accent-lime/50", text: "text-accent-lime", bar: "bg-accent-lime" }
          : pct >= 40
          ? { border: "border-l-accent-orange/50", text: "text-accent-orange", bar: "bg-accent-orange" }
          : { border: "border-l-accent-pink/50", text: "text-accent-pink", bar: "bg-accent-pink" };
      return (
        <div className={`note-card note-in border-l-2 ${tier.border}`} style={delay}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-fg-muted uppercase tracking-wide">
              Quality score
            </span>
            <span className={`text-lg font-display font-bold ${tier.text}`}>{pct}%</span>
          </div>
          <div className="h-1.5 bg-surface rounded-full overflow-hidden">
            <div
              className={`h-full ${tier.bar} rounded-full transition-all duration-700`}
              style={{ width: `${pct}%` }}
            />
          </div>
          {event.reasoning && (
            <p className="text-fg-dim text-[12px] mt-2">{event.reasoning}</p>
          )}
        </div>
      );
    }

    default:
      return null;
  }
}

export default function ResearchNotes({ events }: { events: ResearchEvent[] }) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [events.length]);

  const visible = events.filter(
    (e) => e.type !== "report" && e.type !== "done"
  );
  if (visible.length === 0) return null;

  return (
    <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
      {visible.map((event, i) => (
        <NoteCard key={i} event={event} index={i} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
