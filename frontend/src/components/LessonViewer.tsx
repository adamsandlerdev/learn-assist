import { useState, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Props {
  content: string;
  sources: string[];
  topic: string;
}

function extractHeadings(markdown: string): { id: string; text: string }[] {
  const headings: { id: string; text: string }[] = [];
  const regex = /^## (.+)$/gm;
  let match;
  while ((match = regex.exec(markdown)) !== null) {
    const text = match[1].trim();
    headings.push({ id: text.toLowerCase().replace(/\s+/g, "-"), text });
  }
  return headings;
}

function SourceCard({ url, index }: { url: string; index: number }) {
  let host = url;
  try { host = new URL(url).hostname.replace("www.", ""); } catch {}
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 p-3 bg-surface-raised hover:bg-surface-hover border border-surface-border hover:border-accent-cyan/30 rounded-xl transition-all group"
    >
      <span className="w-7 h-7 rounded-lg bg-accent-cyan/10 text-accent-cyan text-xs font-bold flex items-center justify-center flex-none">
        {index + 1}
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-fg group-hover:text-accent-cyan transition-colors truncate">
          {host}
        </p>
      </div>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-fg-dim group-hover:text-accent-cyan flex-none ml-auto">
        <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M15 3h6v6M10 14L21 3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}

export default function LessonViewer({ content, sources, topic }: Props) {
  const [copied, setCopied] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const headings = useMemo(() => extractHeadings(content), [content]);

  function copyLesson() {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="animate-slide-up">
      {/* Lesson header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="badge bg-accent-lime/15 text-accent-lime">Lesson complete</span>
            <span className="text-xs text-fg-dim">{sources.length} sources</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-fg">{topic}</h2>
        </div>
        <button
          onClick={copyLesson}
          className="flex-none px-4 py-2 bg-surface-raised hover:bg-surface-hover border border-surface-border rounded-xl text-sm text-fg-muted hover:text-fg transition-colors flex items-center gap-2 self-start"
        >
          {copied ? "Copied!" : "Copy lesson"}
        </button>
      </div>

      <div className="flex gap-6">
        {/* Table of contents */}
        {headings.length > 0 && (
          <nav className="hidden lg:block flex-none w-48 sticky top-6 self-start">
            <p className="text-[11px] font-semibold text-fg-dim uppercase tracking-widest mb-3">
              In this lesson
            </p>
            <ul className="space-y-1">
              {headings.map((h) => (
                <li key={h.id}>
                  <button
                    onClick={() => setActiveSection(h.id)}
                    className={`text-left text-[13px] py-1.5 px-2 rounded-lg w-full transition-colors ${
                      activeSection === h.id
                        ? "text-accent-violet bg-accent-violet/10"
                        : "text-fg-muted hover:text-fg hover:bg-surface-raised"
                    }`}
                  >
                    {h.text}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* Lesson body */}
        <div className="flex-1 min-w-0">
          <div className="bg-surface-raised border border-surface-border rounded-2xl p-6 sm:p-8 lesson-prose">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
          </div>

          {/* References */}
          {sources.length > 0 && (
            <div className="mt-8">
              <h3 className="font-display text-base font-semibold text-fg mb-4 flex items-center gap-2">
                <span className="w-1 h-4 bg-accent-cyan rounded-full" />
                Further reading
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {sources.map((src, i) => (
                  <SourceCard key={src} url={src} index={i} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
