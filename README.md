# Learn Assisst

An AI learning platform. You pick a topic — from a catalog or your own — and three agents search the web, check source quality, and assemble a structured lesson you can study in the browser.

This is not a chatbot. Home is a course catalog. Selecting a topic opens a lesson builder. When the agents finish, you get a lesson with a table of contents and further reading.

```
┌─────────────────────┐     SSE stream      ┌─────────────────────────┐
│   React Frontend    │ ◄─────────────────── │   FastAPI Backend       │
│   (Vite + Tailwind) │ ──POST /api/research─► │   + 3 AI Agents        │
└─────────────────────┘                      └─────────────────────────┘
                                                       │
                                            ┌──────────┴──────────┐
                                            │   Llama 3.3 70B     │
                                            │ (HuggingFace Router)│
                                            └──────────┬──────────┘
                                                       │
                                             ┌─────────┴────────┐
                                             │   Tavily Search   │
                                             └──────────────────┘
```

## How it works

Three agents run as a pipeline while the lesson is being built:

1. **Manager** — searches the web and reads pages until it has enough material
2. **Judge** — scores source quality (0–1) and may request a second, narrower search
3. **Analyst** — turns the evidence into a Markdown lesson

Every step streams to the UI over Server-Sent Events.

---

## Requirements

| Requirement | Version |
|---|---|
| Python | 3.11+ |
| Node.js | 18+ |
| HuggingFace account | Free tier — Llama 3.3 70B via the HuggingFace router |
| Tavily account | Free tier — live web search (mock results if no key) |

---

## Installation

### 1. Enter the project

```bash
cd Scholar
```

### 2. Backend

```bash
cd backend

python3 -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate

pip install -r requirements.txt
```

Copy the environment template and add your keys:

```bash
cp ../.env.example .env
```

```env
LLM_BASE_URL=https://router.huggingface.co/v1
LLM_MODEL=meta-llama/Llama-3.3-70B-Instruct
LLM_API_KEY=hf_your_key_here          # huggingface.co → Settings → Access Tokens
TAVILY_API_KEY=tvly-your_key_here     # app.tavily.com  (leave placeholder for mock data)
```

> **No Tavily key?** Leave `TAVILY_API_KEY` as the placeholder. The backend returns deterministic mock search results.

### 3. Frontend

```bash
cd frontend
npm install
```

---

## Running the app

Use two terminals from the project root.

**Terminal 1 — API:**
```bash
cd backend
source .venv/bin/activate
uvicorn main:app --reload --port 8001
```

**Terminal 2 — UI:**
```bash
cd frontend
npm run dev
```

Open **http://localhost:5173**. Vite proxies `/api` to port 8001. If 5173 is taken, Vite prints the next free port.

---

## Directory layout

```
Scholar/
├── backend/
│   ├── main.py            # FastAPI — /api/research SSE + /api/health
│   ├── pipeline.py        # Three-agent orchestration, SSE events
│   ├── config.py          # Env settings (pydantic-settings)
│   ├── agents/
│   │   ├── llm.py         # Shared AsyncOpenAI client (HF router)
│   │   ├── manager.py     # Evidence gathering loop
│   │   ├── judge.py       # Source quality score
│   │   └── analyst.py     # Markdown lesson writer
│   ├── tools/
│   │   ├── search.py      # Tavily search (mock fallback)
│   │   └── scraper.py     # URL text extraction
│   ├── .env               # Secrets (git-ignored)
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.tsx                    # Sidebar + catalog / builder / viewer
│   │   ├── hooks/useResearch.ts       # SSE consumer, state machine
│   │   ├── types.ts                   # Shared TypeScript types
│   │   ├── data/topics.ts             # Catalog topics, categories, difficulty
│   │   └── components/
│   │       ├── TopicCatalog.tsx       # Home: topic grid + custom topic modal
│   │       ├── LessonModules.tsx      # Builder: module outline + progress ring
│   │       ├── ResearchNotes.tsx      # Builder: live research note cards
│   │       └── LessonViewer.tsx       # Finished lesson + further reading
│   ├── vite.config.ts     # Proxies /api → localhost:8001
│   └── package.json
├── docs/
├── .env.example
├── .gitignore
└── README.md
```

---

## Changing the language model

The backend uses any OpenAI-compatible API. Set `LLM_BASE_URL` and `LLM_MODEL` in `.env`:

```env
# OpenAI
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o
LLM_API_KEY=sk-...

# Ollama (local)
LLM_BASE_URL=http://localhost:11434/v1
LLM_MODEL=llama3.3
LLM_API_KEY=ollama
```

---

## Documentation

- [`docs/user-flows.md`](docs/user-flows.md) — catalog → lesson builder → lesson viewer journeys
- [`docs/architecture.md`](docs/architecture.md) — system design, frontend shell, and data flow
- [`docs/agents.md`](docs/agents.md) — agent prompts, tools, and decision logic
- [`docs/api.md`](docs/api.md) — REST and SSE reference
