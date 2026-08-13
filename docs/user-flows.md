# User Journeys

Paths a learner can take in Learn Assisst. The product is a topic catalog and lesson player, not a chat box.

---

## Journey 1 — Catalog topic to finished lesson

**Precondition:** Backend on `:8001`, frontend on `:5173`. User opens `http://localhost:5173`.

### Step 1 — Explore topics (idle)

The home screen shows:

- A left sidebar: **Learn Assisst**, “Explore topics”, “Current lesson”, and a short how-it-works blurb
- A hero: “Pick a topic. We'll build the lesson.”
- Category chips: All, Science, Technology, History, Health
- A grid of topic cards (title, emoji, difficulty, duration, category)
- A dashed **Custom topic** card

No API calls yet.

### Step 2 — Choose a topic

The user clicks a card, e.g. **How Photosynthesis Works**. That title becomes the lesson topic and is posted as `query`.

Alternatively they click **Custom topic**, type a title in the modal, and click **Build lesson**.

### Step 3 — Lesson builder (streaming)

The frontend `POST /api/research` with `{ "query": "..." }` and reads the SSE body.

The catalog is replaced by a three-column builder:

- **Lesson outline** — progress ring plus three modules (Source Discovery, Quality Review, Lesson Assembly)
- **Center preview** — “Lesson in progress” with a live status line and progress bar
- **Research notes** — cards as events arrive
- Top bar: **← Back to topics** (resets to the catalog)

### Step 4 — Module 1: Source Discovery

Notes appear as the Manager works:

| Event | Note card |
|---|---|
| `status` | Status text |
| `tool_call` search_web | Badge “Searching” + query snippet |
| `tool_result` search_web | “Found N sources” |
| `tool_call` get_url_content | Badge “Reading page” + URL |
| `tool_result` get_url_content | “Read hostname” |

Module 1 is marked active (violet). The manager loops until it has enough material or hits 6 iterations.

### Step 5 — Module 2: Quality Review

`manager_done` completes module 1 (lime check). Module 2 becomes active.

A quality-score card shows a percentage bar:

- ≥ 70% — lime, enough to proceed
- 40–69% — orange, borderline
- < 40% — pink, weak

If the score is below 0.7, a second discovery pass runs. New search notes appear; the outline does not rewind module 1. A second score card follows.

### Step 6 — Module 3: Lesson Assembly

Module 2 completes. Module 3 is active while the Analyst writes.

### Step 7 — Lesson viewer

When the `report` event arrives, the builder is replaced by the lesson:

- Badge **Lesson complete** and source count
- Topic title and **Copy lesson**
- Desktop table of contents from `##` headings
- Markdown body (`.lesson-prose`)
- **Further reading** — numbered cards that open in a new tab

All three modules show complete. **Explore another topic** returns to the catalog.

---

## Journey 2 — Custom topic

Same as Journey 1 after submit. The modal is the only free-text entry. Enter submits; Cancel closes without starting a lesson.

---

## Journey 3 — Mock search (no Tavily key)

**Precondition:** `TAVILY_API_KEY` is missing or a `your_…` placeholder.

Identical to Journey 1 except:

- `search_web` returns five fixed mock hits
- Mock URLs often 404 in Further reading
- `get_url_content` on those URLs returns an error string; the manager keeps going on snippets
- The Analyst still writes a readable lesson from the mock text

Useful for local demos without a search key.

---

## Journey 4 — Failure mid-lesson

If the LLM or network dies mid-stream:

1. The pipeline raises and FastAPI closes SSE
2. `useResearch` sets `phase: "error"`
3. The center column shows **Lesson failed** — check API keys and retry
4. Outline and notes stay as far as they got
5. **Back to topics** resets

---

## Journey 5 — Second research pass (low quality)

Judge score &lt; 0.7:

1. Quality card is orange or pink
2. Status: deeper research
3. New search/read notes appear under Source Discovery
4. A second quality card, usually higher
5. Lesson Assembly always runs after the second pass (no infinite loop)

---

## Journey 6 — Keyboard and focus

| Action | How |
|---|---|
| Filter catalog | Click a category chip |
| Start a curated lesson | Click a topic card |
| Custom lesson | Click Custom topic, type, Enter or Build lesson |
| Leave a lesson | Back to topics / Explore another topic |
| Copy finished lesson | Copy lesson |

Interactive controls are tabbable. Focus uses the browser default.

---

## Journey 7 — Long custom topics

The custom modal sends the full string to the Manager. More specific titles tend to produce tighter searches. The frontend does not cap length; the backend still trims evidence to the first 10 sources for the Analyst.
