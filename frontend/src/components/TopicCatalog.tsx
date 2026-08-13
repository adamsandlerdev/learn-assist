import { useState } from "react";
import { TOPICS, CATEGORIES, DIFFICULTY_COLORS } from "../data/topics";

interface Props {
  onSelect: (topic: string) => void;
  disabled: boolean;
}

export default function TopicCatalog({ onSelect, disabled }: Props) {
  const [category, setCategory] = useState<string>("All");
  const [customOpen, setCustomOpen] = useState(false);
  const [customTopic, setCustomTopic] = useState("");

  const filtered =
    category === "All" ? TOPICS : TOPICS.filter((t) => t.category === category);

  function submitCustom() {
    const q = customTopic.trim();
    if (q && !disabled) {
      onSelect(q);
      setCustomOpen(false);
      setCustomTopic("");
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-accent-violet/20 via-surface-raised to-accent-cyan/10 border border-surface-border p-8 sm:p-10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-violet/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
        <div className="relative">
          <span className="badge bg-accent-violet/20 text-accent-violet mb-4">
            AI-Powered Learning
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-fg leading-tight max-w-lg">
            Pick a topic.
            <br />
            <span className="text-accent-cyan">We'll build the lesson.</span>
          </h2>
          <p className="mt-3 text-fg-muted max-w-md text-[15px] leading-relaxed">
            Choose from curated subjects or create your own. Our agents research,
            verify sources, and assemble a structured lesson — not a chat reply.
          </p>
        </div>
      </div>

      {/* Category filter */}
      <div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              disabled={disabled}
              className={`flex-none px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                category === cat
                  ? "bg-accent-violet text-white shadow-glow"
                  : "bg-surface-raised text-fg-muted hover:text-fg hover:bg-surface-hover border border-surface-border"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Topic grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((topic) => (
          <button
            key={topic.id}
            onClick={() => !disabled && onSelect(topic.title)}
            disabled={disabled}
            className="topic-card text-left group"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${topic.color} opacity-60`} />
            <div className="relative">
              <div className="flex items-start justify-between mb-3">
                <span className="text-3xl">{topic.emoji}</span>
                <span className={`badge ${DIFFICULTY_COLORS[topic.difficulty]}`}>
                  {topic.difficulty}
                </span>
              </div>
              <h3 className="font-display font-semibold text-fg text-[15px] leading-snug mb-2 group-hover:text-accent-cyan transition-colors">
                {topic.title}
              </h3>
              <div className="flex items-center gap-3 text-xs text-fg-dim">
                <span>{topic.category}</span>
                <span>·</span>
                <span>{topic.duration}</span>
              </div>
            </div>
          </button>
        ))}

        {/* Custom topic card */}
        <button
          onClick={() => !disabled && setCustomOpen(true)}
          disabled={disabled}
          className="topic-card text-left border-dashed border-surface-border/80 hover:border-accent-violet/50 flex flex-col items-center justify-center min-h-[140px] gap-2"
        >
          <div className="w-10 h-10 rounded-xl bg-surface-hover flex items-center justify-center text-xl text-fg-dim">
            +
          </div>
          <span className="text-sm font-medium text-fg-muted">Custom topic</span>
        </button>
      </div>

      {/* Custom topic modal */}
      {customOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-surface-raised border border-surface-border rounded-2xl p-6 shadow-card animate-slide-up">
            <h3 className="font-display text-lg font-semibold text-fg mb-1">
              Create a custom lesson
            </h3>
            <p className="text-sm text-fg-muted mb-4">
              Enter any topic and we'll build a full lesson around it.
            </p>
            <input
              autoFocus
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submitCustom()}
              placeholder="e.g. The history of jazz music"
              className="w-full bg-surface border border-surface-border rounded-xl px-4 py-3 text-fg placeholder-text-dim outline-none focus:border-accent-violet/50 focus:ring-1 focus:ring-accent-violet/30 mb-4"
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => { setCustomOpen(false); setCustomTopic(""); }}
                className="px-4 py-2 text-sm text-fg-muted hover:text-fg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={submitCustom}
                disabled={!customTopic.trim()}
                className="px-5 py-2 bg-accent-violet hover:bg-accent-violet/90 disabled:opacity-40 text-white text-sm font-medium rounded-xl transition-colors"
              >
                Build lesson
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
