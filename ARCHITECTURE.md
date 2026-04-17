# Meld — Architecture & Product Brief

This document is written for LLM agents continuing work on Meld. It covers what the product is, why it exists, every design decision made so far, the full technical architecture, and the current state of the codebase. Read this before writing any code.

---

## What Meld Is

Meld is an AI-powered document drafting assistant. You give it a job to do, the context it needs, and it returns a structured, editable, versioned document — not a chat reply.

The core premise: knowledge workers (PMs, engineers, salespeople) spend enormous time turning messy context — Slack threads, meeting notes, voice memos, rough briefs — into clean structured documents. They know what needs to be written. They're not sure how to structure it. And they don't know what they don't know.

Meld solves all three.

The tagline: **"Turns your messy notes into clean, structured documents."**

---

## What Meld Is Not

This distinction is foundational. Meld is not:

- A chat interface. There is no back-and-forth. You give it context, it gives you a document.
- A writing assistant. It doesn't help you write paragraphs. It generates the whole document, structured, in one shot.
- A generic AI tool. Every task type has its own prompt, its own output schema, its own sections. There is no generic "ask me anything" mode.
- An editor. The AI generates. You refine. They are separate acts.

---

## Core Design Principles

These were established before the codebase existed. Everything in the code should serve these.

### 1. Artifact-first
The output is always a document (an "artifact"), never a conversation. Sections are independently editable. Every save and every generation creates a new version. Nothing is ever overwritten.

### 2. Context has roles
Every piece of context you feed in has an explicit role that tells the AI *how* to use it — not just *what* it is. The six roles: Goal, Constraint, Reference, Input, Example, Source of Truth. A constraint is applied differently than a reference. A source of truth overrides everything else. This is not tagging for organization — it's how the AI interprets inputs.

### 3. The trust layer is non-negotiable
After every generation, the right panel surfaces: Assumptions (what the AI guessed), Missing Information (what would improve the output), and Quality Flags (automated warnings). This is not a nice-to-have. It is the product's core claim: unlike every other AI tool, Meld tells you what might be wrong. High-severity assumptions are shown in red. The user is expected to act on them.

### 4. Context toggles are a debugging primitive
Every context item has an on/off switch. The workflow: if output is wrong, don't rewrite your prompt — toggle context items on and off and regenerate to isolate what's causing the problem. This is Meld's version of test isolation.

### 5. Branching is free and encouraged
Branches let users explore alternative directions without losing their main thread. Creating a branch costs nothing. The compare view lets users adopt sections across branches. This mirrors how PMs actually think: "what if we cut scope?" "what does the aggressive version look like?"

### 6. Specificity over length
The AI prompts explicitly instruct against generic output. "Avoid MBA fluff. Write like a sharp PM who values clarity over length." If the context is thin, the output is honest about being thin — it does not pad with filler. Quality flags surface when this rule is being violated.

---

## Technical Stack

| Layer | Technology | Notes |
|---|---|---|
| Framework | Next.js 16 (App Router, TypeScript) | Turbopack dev server |
| UI | shadcn/ui + Tailwind CSS 4 | Dark mode only |
| State | Zustand | 3 stores, all with localStorage persistence |
| Persistence | Browser localStorage | `meld_` prefix on all keys |
| AI | OpenAI GPT-4o | Via `/api/generate` server route |
| Schema validation | Zod | Per task type, output validated on server |
| Icons | lucide-react | |
| Date utilities | date-fns | |
| IDs | uuid v4 | |

**There is no database. There is no auth. There is no backend beyond the single API route.** Everything is localStorage on the client. This is intentional for the current stage — local-first, zero infrastructure.

---

## File Structure

```
src/
├── app/
│   ├── layout.tsx                    # Root layout — dark mode, header, StoreHydration
│   ├── page.tsx                      # Dashboard — task list, sorted by updated_at
│   ├── globals.css                   # Tailwind base styles
│   ├── tasks/
│   │   ├── new/page.tsx              # Task creation flow
│   │   └── [taskId]/
│   │       ├── page.tsx              # Workspace page (3-pane layout)
│   │       └── compare/page.tsx      # Side-by-side version compare
│   └── api/
│       └── generate/route.ts         # POST — AI generation endpoint
│
├── components/
│   ├── workspace/
│   │   ├── workspace-layout.tsx      # Assembles the 3 panes
│   │   ├── left-rail.tsx             # Task info, context, branches, versions
│   │   ├── center-pane.tsx           # Document (or skeleton or empty state)
│   │   └── right-rail.tsx            # Generate button, trust layer, branch controls
│   ├── editor/
│   │   ├── artifact-editor.tsx       # Wraps SectionEditor, handles save → new version
│   │   ├── section-editor.tsx        # Per-section hover-to-edit, Ctrl+S save
│   │   ├── section-config.ts         # Section definitions per task type
│   │   └── section-skeleton.tsx      # Loading placeholders during generation
│   ├── onboarding-dialog.tsx         # First-time user welcome
│   ├── providers.tsx                 # StoreHydration wrapper (prevents SSR mismatch)
│   └── ui/                           # shadcn/ui primitives (badge, button, dialog, etc.)
│
└── lib/
    ├── types/
    │   ├── domain.ts                 # Core interfaces: Task, ContextItem, Artifact, etc.
    │   ├── enums.ts                  # TaskType, Vertical, ContextItemRole, Severity, etc.
    │   └── schemas.ts                # Zod schemas for AI output, one per task type
    ├── store/
    │   ├── task-store.ts             # Tasks CRUD
    │   ├── context-store.ts          # Context items CRUD + toggle
    │   ├── artifact-store.ts         # Artifacts, versions, branches, assumptions, runs
    │   └── storage.ts                # localStorage read/write helpers (meld_ prefix)
    ├── ai/
    │   └── prompts/
    │       ├── prd.ts
    │       ├── review-flow.ts
    │       ├── edge-cases.ts
    │       ├── tickets.ts
    │       ├── tech-spec.ts
    │       ├── adr.ts
    │       ├── post-mortem.ts
    │       ├── proposal.ts
    │       └── battle-card.ts
    ├── files.ts                      # File processing for context upload
    ├── onboarding.ts                 # First-visit detection
    └── utils.ts                      # cn() className utility
```

---

## Domain Model

These are the core data structures. All defined in `src/lib/types/domain.ts`.

### Task
The atomic unit of work. One job = one task.
```ts
{
  id: string
  title: string
  task_type: TaskType          // e.g. "write_prd", "write_tech_spec"
  objective: string            // plain-language description of what the user wants
  constraints: string[]        // extracted from ContextItems with role=constraint at creation
  status: "draft" | "generating" | "completed" | "error"
  created_at: string
  updated_at: string
}
```

### ContextItem
A piece of information fed to the AI. Has a role that determines how the AI uses it.
```ts
{
  id: string
  task_id: string
  type: "note" | "text" | "image" | "file" | "url" | "code_snippet"
  role: "goal" | "constraint" | "reference" | "input" | "example" | "source_of_truth"
  label: string                // short name the user gives it
  content: string              // the actual text content
  file_url?: string            // base64 for file/image uploads
  is_active: boolean           // toggle — inactive items are excluded from generation
  priority?: number
  created_at: string
}
```

### Artifact
The document container for a task. One task has one artifact. An artifact has multiple versions across multiple branches.
```ts
{
  id: string
  task_id: string
  artifact_type: TaskType
  current_version_id: string | null   // the version currently displayed
  created_at: string
  updated_at: string
}
```

### ArtifactVersion
A snapshot. Created on every AI generation and every manual save. Never mutated.
```ts
{
  id: string
  artifact_id: string
  branch_id: string
  parent_version_id: string | null    // version lineage
  title: string
  task_type: TaskType
  structured_payload: Record<string, unknown>   // the actual document data, keyed by section
  content_json: unknown
  content_markdown: string
  generation_summary?: string
  created_by: "ai" | "user"
  created_at: string
}
```

### Branch
A parallel document thread. Every task starts with a "main" branch (is_primary: true). Users can create named branches to explore alternatives.
```ts
{
  id: string
  task_id: string
  name: string
  source_version_id: string | null    // where it branched from
  is_primary: boolean
  created_at: string
}
```

### Assumption / MissingInfo
The trust layer. Generated by the AI and stored per version.
```ts
// Assumption
{
  id: string
  task_id: string
  artifact_version_id: string
  text: string
  severity: "low" | "medium" | "high"
  type: string
  created_at: string
}

// MissingInfo (same shape, minus type field)
```

### GenerationRun
A record of every AI generation attempt (including failed ones).
```ts
{
  id: string
  task_id: string
  artifact_id: string
  branch_id: string
  provider: string             // "openai"
  model: string                // "gpt-4o"
  task_template: string        // task type used
  active_context_ids: string[] // which context items were active
  quality_flags: string[]
  status: "pending" | "running" | "completed" | "failed"
  input_summary: string
  output_version_id: string | null
  started_at: string
  completed_at: string | null
}
```

---

## State Management

Three Zustand stores. All persist to localStorage via `storage.ts`. All have a `hydrated` flag to prevent SSR mismatches — the `StoreHydration` component in `providers.tsx` calls `hydrate()` on mount.

### task-store
CRUD for tasks. `createTask`, `updateTask`, `deleteTask`, `getTask`.

### context-store
CRUD for context items. `addItem`, `updateItem`, `removeItem`, `toggleActive`, `getByTask`, `getActiveByTask`.

### artifact-store
The largest store. Manages: artifacts, versions, branches, assumptions, missingInfo, generationRuns.

Key behaviors:
- `createVersion` automatically sets `artifact.current_version_id` to the new version
- `setCurrentVersion` lets users navigate the version history
- `getVersionsByBranch` returns versions sorted newest-first
- `setAssumptions` / `setMissingInfo` replaces all trust layer data for a given version (not appended)

### Storage key map
```
meld_tasks
meld_context_items
meld_artifacts
meld_versions
meld_branches
meld_assumptions
meld_missing_info
meld_generation_runs
```

---

## Task Types & Verticals

The system is organized by vertical. Each task type belongs to exactly one vertical.

### Vertical enum
```
product | engineering | sales
```

### Current task types

**Product**
| ID | Label | Output |
|---|---|---|
| `write_prd` | Write PRD | Full product requirements doc with goals, requirements, user stories, analytics, rollout |
| `review_flow` | Review Flow | Structured critique: UX issues, business issues, technical ambiguities, suggested improvements |
| `edge_cases` | Generate Edge Cases | Categorized edge cases, empty states, error states, validation and permission issues |
| `break_into_tickets` | Break into Tickets | Epic summary + ticket list with acceptance criteria, dependencies, priority |

**Engineering**
| ID | Label | Output |
|---|---|---|
| `write_tech_spec` | Write Tech Spec | Overview, problem, technical approach, API design, data model, risks |
| `write_adr` | Write ADR | Status, context, decision, consequences, alternatives considered |
| `write_post_mortem` | Write Post-Mortem | Timeline, root cause, contributing factors, impact, immediate actions, long-term fixes |

**Sales**
| ID | Label | Output |
|---|---|---|
| `write_proposal` | Write Proposal | Executive summary, problem, solution, benefits, proof points, objection handling, next steps |
| `build_battle_card` | Build Battle Card | Competitor summary, our strengths/weaknesses, their strengths/weaknesses, win themes, trap questions, deal signals |

### Adding a new task type
1. Add to `TaskType` enum and `TASK_TYPE_VERTICAL` map in `src/lib/types/enums.ts`
2. Add section config array in `src/components/editor/section-config.ts`
3. Add Zod output schema in `src/lib/types/schemas.ts` and register in `OUTPUT_SCHEMAS`
4. Create prompt builder in `src/lib/ai/prompts/[type].ts`
5. Import and register in `src/app/api/generate/route.ts`

No other files need changing.

---

## Section System

Sections are the building blocks of every document. Each task type has a fixed list of sections. Defined in `src/components/editor/section-config.ts`.

```ts
interface SectionConfig {
  key: string        // matches the key in structured_payload
  label: string      // display name
  type: "text" | "list" | "nested_list" | "ticket_list"
}
```

**Section types:**
- `text` — plain text, edited as a textarea
- `list` — array of strings, edited one item per line
- `nested_list` — array of `{ name: string, cases: string[] }` objects, edited as JSON
- `ticket_list` — array of ticket objects, edited as JSON, rendered as structured cards

The `SectionEditor` component handles hover-to-edit for all section types. Editing a section and saving (Save button or Ctrl+S) calls `ArtifactEditor.handleSave` which creates a new `ArtifactVersion` with `created_by: "user"`.

---

## AI Generation Pipeline

### Flow

```
User clicks Generate
  → RightRail.handleGenerate()
  → Creates GenerationRun (status: running)
  → POST /api/generate
      → Selects prompt builder by task_type
      → Builds prompt (objective + constraints + active context items)
      → Calls OpenAI gpt-4o with response_format: json_object
      → Validates response against Zod schema (safeParse — graceful fallback)
      → Returns: structured_payload, assumptions, missing_information, quality_flags
  → createVersion() with AI output
  → setAssumptions(), setMissingInfo()
  → updateGenerationRun(status: completed)
  → CenterPane re-renders with new version
  → RightRail re-renders trust layer
```

### Prompt structure (all task types follow this pattern)
```
[Role declaration — who the AI is for this task]

## Objective
[User's objective]

## Constraints
[User's constraints, bullet list]

## Context
[Context items formatted as: [ROLE: Label]\nContent\n\n...]

## Instructions
[Task-specific instructions + JSON schema to return]
```

### Trust layer contract
Every prompt instructs the AI to return three special fields in addition to the document content:
- `assumptions`: `[{ text: string, severity: "low"|"medium"|"high" }]`
- `missing_information`: `[{ text: string, severity: "low"|"medium"|"high" }]`
- `quality_flags`: `string[]` — values like `insufficient_context`, `generic_section_detected`, `requirements_inferred`, `constraint_not_used`, `no_technical_stack_specified`

These are stripped from the structured_payload for display but stored via `setAssumptions` / `setMissingInfo` / `updateGenerationRun`.

### Current model
OpenAI GPT-4o, `temperature: 0.7`, `max_tokens: 4096`. The model is hardcoded in the API route. Changing it requires editing `route.ts`.

---

## UI Architecture

### Three-pane workspace

```
┌─────────────┬───────────────────────────┬──────────────┐
│  LEFT RAIL  │       CENTER PANE         │  RIGHT RAIL  │
│  (260px)    │       (flex-1)            │  (300px)     │
│             │                           │              │
│ Task info   │  Document (ArtifactEditor)│  Generate    │
│ Constraints │  or Skeleton              │  Quality     │
│ Context     │  or Empty state           │  Assumptions │
│  + toggles  │                           │  Missing info│
│  + add/rm   │                           │  Branches    │
│ Branches    │                           │              │
│ Versions    │                           │              │
└─────────────┴───────────────────────────┴──────────────┘
```

**Left rail** (`left-rail.tsx`):
- Task type badge, title, objective, constraints
- Context items grouped by role — each has an on/off Switch and a remove button (×). Hover to see remove.
- "+ Add" button opens a Dialog for adding new context items mid-workflow (2-step: role picker → label/content)
- Branches list — click to switch active branch
- Versions list — click to navigate to that version (calls `setCurrentVersion`)

**Center pane** (`center-pane.tsx`):
- If generating: skeleton placeholders with section names
- If no version: empty state prompting user to Generate
- If version exists: `ArtifactEditor` → `SectionEditor`

**Right rail** (`right-rail.tsx`):
- Generate / Regenerate button
- Error display (generation failures)
- Quality flags (yellow ! prefix)
- Assumptions (color-coded by severity: red !! / yellow ! / gray ·)
- Missing information (color-coded ? prefix)
- Create Branch button → Dialog with name input
- Compare Branches link → `/tasks/[taskId]/compare` (shown only when a version exists)

### New task page (`/tasks/new`)
- Vertical filter pills at top: All / Product / Engineering / Sales
- Task type cards filtered by active vertical — show vertical badge when "All" is selected
- Each task type card has a vertical-specific objective placeholder
- Structured context tab (role picker → label + content + optional file) + Quick Dump tab
- Create Task creates the task, main branch, and all context items, then navigates to workspace

### Compare page (`/tasks/[taskId]/compare`)
- Two version dropdowns (any version across any branch for this task)
- Side-by-side section-by-section rendering
- "Changed" badge on sections that differ
- "Adopt to right →" / "← Adopt to left" buttons on changed sections
- Adopting creates a new version on the target branch with the adopted section value

---

## Context Role System (in depth)

This is one of Meld's most important differentiators. When a user adds context, they assign a role. The prompt builder formats context as:

```
[GOAL: Feature vision]
We want a notification system that feels native...

[CONSTRAINT: Tech limits]
Must use existing Node.js backend. No new services.

[REFERENCE: Competitor example]
Intercom's notification center groups by type...
```

The AI is instructed to treat each role differently. A SOURCE_OF_TRUTH overrides everything. A CONSTRAINT applies regardless of what other context says. A REFERENCE informs but doesn't dictate. This is richer than just dumping all text together.

The six roles and their intent:
- **Goal** — what the user is trying to achieve (directional)
- **Constraint** — hard limits (the AI must respect these)
- **Reference** — background, prior art, competitor examples (informs)
- **Input** — the primary subject being worked on (the flow, the feature, the incident)
- **Example** — models the style/format of the output
- **Source of Truth** — the authoritative document that overrides ambiguity

---

## Known Issues & Gaps (as of current build)

### Functional gaps
- **No task deletion UI** — `deleteTask()` exists in the store but there's no button on the dashboard
- **No export** — no PDF, Notion, Confluence, or clipboard-to-markdown export
- **No auth / no cross-device sync** — everything is localStorage, single-device only
- **No branch rename or delete** — branches can be created and switched but not managed
- **File upload in workspace context is text-only** — the "+ Add" dialog in the left rail only supports text input. File upload is only available in the new task creation flow.
- **Image context items** — images are stored as base64 but not sent to the AI as vision inputs. They're stored as `[Image: filename]` text.

### Performance / experience concerns
- **Generation time** — GPT-4o with `max_tokens: 4096` typically takes 30–60 seconds for complex documents. There is no streaming. The user sees a skeleton and then the full document appears. This is a significant UX problem for the "drafting assistant" feel.
- **No mobile layout** — the 3-pane workspace is desktop-only
- **localStorage limits** — large context items (long files pasted as text) can push toward the 5MB localStorage limit

### Architecture concerns
- **Constraints are extracted at task creation only** — constraints embedded in context items with `role=constraint` are extracted into `task.constraints` when the task is created. If you add a new constraint context item from the workspace, it updates the context store but NOT `task.constraints`. The AI generation uses `task.constraints` directly. This creates a subtle inconsistency.
- **`content_markdown` is always empty from the server** — the API route returns `content_markdown: ""` and notes it's "derived client-side". The client derives it in `payloadToMarkdown()` in `artifact-editor.tsx` but only when saving an edit, not on generation. Versions created by AI have empty `content_markdown`.

---

## Open Product Questions

These were raised during development but not resolved:

1. **Time lag as a design problem** — The product owner has flagged that the 30–60 second generation time may violate core principles about how the tool should feel. This is unresolved. Potential directions: streaming output (section by section), smaller/faster models for first draft, speculative generation.

2. **Horizontal vs. vertical depth** — The product was expanded from PM-only to 3 verticals (Product, Engineering, Sales). The product owner has expressed concern that expanding scope may dilute core principles. The architecture supports horizontal expansion (adding task types is cheap) but whether that's the right product direction is an open question.

3. **The "wow" problem** — The product owner tested the tool on an existing polished PRD and didn't find the value. The actual value is in the chaos-to-structure direction (messy notes → clean doc), not in reviewing already-structured documents. This positioning has not been solved in the UI.

4. **Core principles may be drifting** — The product owner has indicated that original founding principles are being lost. These principles have not been fully documented from the product owner's perspective. The GUIDE.md and this document represent a reconstruction from available materials, not a direct transcription of the founding vision.

---

## Environment Setup

```bash
# Clone and install
npm install

# Add your OpenAI key
cp .env.local.example .env.local
# Edit .env.local: OPENAI_API_KEY=sk-...

# Run dev server
npm run dev
# → http://localhost:3000

# Production build
npm run build
```

---

## Repo

GitHub: `https://github.com/mohsinfd/meld`
