# System Architecture

## High-level overview

Learn Assisst is two processes talking over HTTP:

```
Browser
  │
  │  1. GET  localhost:5173         (Vite dev server)
  │  2. POST localhost:5173/api/... (proxied → 8001)
  │
  ▼
Vite Dev Server  (:5173)
  │
  │  proxy /api/* → http://localhost:8001
  │
  ▼
FastAPI  (:8001)
  │
  ├── POST /api/research
  │     └── pipeline.py (async generator)
  │           ├── agents/manager.py  → tools/search.py
  │           │                      → tools/scraper.py
  │           ├── agents/judge.py
  │           └── agents/analyst.py
  │
  └── GET /api/health
```

The UI has three screens, not a chat thread:

1. **Topic catalog** (idle) — pick a curated subject or open a custom-topic modal
2. **Lesson builder** (running / error) — three-column workspace while agents work
3. **Lesson viewer** (done) — structured lesson with table of contents and sources

---

## Backend layer

### Application entry — `main.py`

A small FastAPI app with CORS and two routes:

- `GET /api/health` — `{ "status": "ok" }`
- `POST /api/research` — body `{ "query": str }`, response `text/event-stream`

The stream wraps `research_pipeline`. FastAPI writes each yielded string to the response. A run can last 30–120 seconds, so `Cache-Control: no-cache` and `X-Accel-Buffering: no` stop proxies from buffering.

### Orchestration — `pipeline.py`

`research_pipeline(query)` coordinates the three agents and emits SSE strings.

```
research_pipeline(query)
│
├── emit: status "Starting research"
│
├── run_manager(query, max_iterations=6)       ← async generator
│     yields: tool_call, tool_result, manager_done, evidence
│
├── emit: status "Evaluating quality"
│
├── run_judge(query, evidence)                 ← single async call
│     returns: {score, reasoning, sufficient}
│
├── emit: judgment event
│
├── [if not sufficient]:
│     run_manager(refined_query, max_iterations=3)
│     run_judge(query, all_evidence)
│     emit: judgment event
│
├── emit: status "Writing report"
│
├── run_analyst(query, evidence)               ← single async call
│     returns: markdown string
│
├── emit: report event
└── emit: done event
```

Events use `data: {json}\n\n`. The event kind lives inside the JSON `type` field.

### Settings — `config.py`

`pydantic-settings` reads `backend/.env` once per process (`@lru_cache`).

| Field | Default | Purpose |
|---|---|---|
| `llm_base_url` | `https://router.huggingface.co/v1` | OpenAI-compatible chat endpoint |
| `llm_model` | `meta-llama/Llama-3.3-70B-Instruct` | Model id |
| `llm_api_key` | _(required)_ | LLM provider key |
| `tavily_api_key` | _(required)_ | Search key; placeholder turns on mock mode |

### LLM client — `agents/llm.py`

Cached `AsyncOpenAI` pointed at `llm_base_url`. HuggingFace Router speaks the OpenAI spec, so swapping providers is env-only.

### External tools

#### `tools/search.py` — `search_web(query, max_results)`

Calls Tavily via `httpx`. If the key looks like a placeholder or the request fails, it returns five deterministic mock hits from a template corpus.

#### `tools/scraper.py` — `get_url_content(url)`

Fetches HTML, strips chrome tags with BeautifulSoup, returns up to 5000 characters of text. Errors become bracketed strings so the manager loop can continue.

---

## Frontend layer

### State management — `hooks/useResearch.ts`

```typescript
{
  phase: "idle" | "running" | "done" | "error",
  events: ResearchEvent[],
  report: string | null,
  sources: string[],
  topic: string | null,
}
```

`runResearch(query)` stores the topic, posts to `/api/research`, and reads the body as a `ReadableStream`. Chunks are decoded into a buffer split on `\n\n`. Incomplete trailing events stay in the buffer.

- `report` events set `report` and `sources`
- `done` sets `phase: "done"`
- everything else appends to `events`

`reset()` returns to idle and shows the catalog again.

### Component hierarchy

```
App
├── Sidebar                    — Explore topics / Current lesson + how-it-works
├── [idle] TopicCatalog
│   ├── Category chips         — All, Science, Technology, History, Health
│   ├── Topic cards            — from data/topics.ts
│   └── Custom topic modal     — free-text lesson title
├── [running | error] LessonBuilder
│   ├── LessonModules          — progress ring + 3 modules
│   ├── Center preview         — in-progress / error state
│   └── ResearchNotes          — live note cards from SSE events
└── [done] LessonViewer
    ├── Table of contents      — H2 headings from the Markdown
    ├── Lesson body            — ReactMarkdown
    └── Further reading        — numbered source cards
```

### LessonModules derivation

`LessonModules` scans `events` and maps them onto three course modules:

| Module | Maps to | Active when | Done when |
|---|---|---|---|
| 1. Source Discovery | Manager | `tool_call` / `tool_result` | `manager_done` or `judgment` |
| 2. Quality Review | Judge | after manager done / “evaluat…” status | `report` |
| 3. Lesson Assembly | Analyst | “analyst” status | `report` |

No extra backend state is needed.

### Visual design

The UI is a dark learning-platform shell, not a chat transcript.

| Token | Role |
|---|---|
| `surface` / `surface-raised` / `surface-border` | Navy page, cards, dividers |
| `accent-violet` | Primary actions, active module, brand |
| `accent-cyan` | Search notes, links, secondary highlight |
| `accent-lime` | Completed modules, quality pass, “lesson complete” |
| `accent-pink` / `accent-orange` | Errors and borderline quality |
| `fg` / `fg-muted` / `fg-dim` | Headings, body, captions |

Typography: **Space Grotesk** (display) and **DM Sans** (body). Lesson Markdown uses `.lesson-prose`. Color tokens are flattened in `tailwind.config.js` so `@apply` and utility classes resolve cleanly.

---

## End-to-end data flow

```
1. User clicks a catalog card (or submits a custom topic)
   → TopicCatalog calls runResearch(topic title)

2. useResearch: fetch POST /api/research {query}
   → Vite proxy → FastAPI :8001
   → StreamingResponse(research_pipeline(query))

3. pipeline.py:
   a. run_manager — tool loop (search_web, get_url_content)
   b. run_judge — JSON {score, reasoning, sufficient}
   c. optional second manager pass if score < 0.7
   d. run_analyst — Markdown lesson

4. Each step yields "data: {json}\n\n"

5. useResearch parses SSE → setState

6. React:
   - LessonModules: progress from event types
   - ResearchNotes: one card per event
   - LessonViewer: Markdown + sources when report arrives
```

---

## Concurrency and performance

- LLM, search, and scrape calls are async; the FastAPI loop is not blocked
- Each request owns its own pipeline generator; the LLM client is shared
- Tools inside one manager iteration run sequentially
- Judge and Analyst see at most 10 evidence items; nothing is persisted after the request

---

## Security notes

- `.env` is git-ignored
- CORS allows `http://localhost:5173` only — change this for production
- Scrape timeout is 15s; output is capped at 5000 characters
- Requests are stateless; no user data is stored
