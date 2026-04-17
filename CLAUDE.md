@AGENTS.md

---

# Meld — Product Guardrails

Read this before writing any code. These rules are non-negotiable. When in doubt, do less.

---

## 1. What Meld Is

Meld is an operating layer that turns messy working context into structured, editable work artifacts.

It is not a drafting assistant. It is not a prose helper. It is not a chatbot. It is not a generic AI tool.

The core loop is exactly this, in order:
1. Messy input
2. Structured context (with roles)
3. Artifact generation
4. Versioning
5. Branching
6. Comparison
7. Refinement

Do not build features that sit outside this loop without a strong reason.

---

## 2. Non-Negotiables

These cannot be compromised. If a proposed change violates one of these, stop and challenge it.

### Meld is not a chatbot
No chat bubbles as a primary interface. No conversational transcript as the main workflow. Natural language commands are allowed as controls around the artifact. If a feature makes the product feel more like ChatGPT, challenge it first.

### ArtifactVersion is the only canonical AI output
Every meaningful generation must resolve into an `ArtifactVersion`. Do not persist "assistant answers" as a parallel data structure. The center-pane artifact is the product truth. Internal transient generation states are fine; persisted truth must be artifact-based.

### Branches must preserve lineage
Any meaningful alternative direction must be represented through `Branch` and `ArtifactVersion` lineage. Never overwrite prior work when the user explores a new direction. Branches must remain visible and understandable.

### Context must stay visible and debuggable
Context must always be visible, editable, and toggleable. Never bury important context only inside hidden prompt assembly. Bad output must be traceable to active context.

### Context roles must remain meaningful
Every `ContextItem` must have a semantic role: `goal`, `constraint`, `reference`, `input`, `example`, `source_of_truth`. Prompt assembly must treat these roles differently. `source_of_truth` should be weighted highest and override softer context when conflicts exist.

### Constraints cannot have two sources of truth
`task.constraints` and constraint-role `ContextItem` entries must not diverge. Generation must always use the true current active constraint set. This is not a display bug — it is a thesis bug. Fix, do not paper over.

### The trust layer is mandatory
Every generation must produce:
- `assumptions` — what the AI guessed
- `missing_information` — what would improve the output
- `quality_flags` — honest signals about output quality

These must be stored as discrete entities linked to each `ArtifactVersion`. Do not omit them. Do not make them optional.

### Specificity over length
Prompt instructions must explicitly reject: MBA fluff, filler, generic AI prose, empty section padding. Prefer sharp, builder-ready clarity. If the AI doesn't have enough context to be specific, it should say so honestly rather than pad.

### User edits must be preserved
Every manual edit creates a new `ArtifactVersion`. Never overwrite user work silently. Editing must not feel heavy — but versioning must be real.

### Keep compare simple
v1 compare supports: two versions or branches side-by-side, section-level highlighting of changes, section-level adopt/replace. Do not implement merge logic, CRDTs, or multiplayer reconciliation in v1.

### Quick Dump is a first-class entry path
Users must be able to paste chaotic notes in one box and go. Do not demote Quick Dump to an afterthought. Auto-classification of dumped content is a good future idea — but do not let it block the dump.

---

## 3. Context Principles

**Roles are not tags.** They change how the AI uses the input.

**Toggles are a debugging primitive.** Only `is_active: true` items go to generation. The user should be able to disable items one by one to isolate bad output. Never silently include inactive items "for relevance."

**`source_of_truth` overrides.** When a `source_of_truth` item conflicts with a `reference` or `input` item, the former wins. Make this explicit in prompt assembly, not implicit.

---

## 4. Output and Editing

**`structured_payload` is the raw AI output, validated against the Zod schema. It is canonical.**

**`content_json` is what the editor uses. It should equal `structured_payload` at generation time.**

**`content_markdown` is derived and export-only.** It must be generated for both AI-produced and user-edited versions. It must never become a manual sync point.

Do not let multiple editable truth formats drift apart. One canonical format per layer.

---

## 5. Trust Layer

Assumptions and missing information are not error messages. They are the product's honesty mechanism. Every other AI tool pretends to know everything. Meld does not.

Severity drives UI treatment:
- `high` — visually distinct (red). Guessed something fundamental: target user, tech stack, platform, business model.
- `medium` — yellow. Reasonable assumption but probably context-specific.
- `low` — gray/muted. Safe assumption, noted for transparency.

Do not overdo alert styling. Severity should clarify, not create panic.

Quality flags are mandatory and honest:
- `insufficient_context`
- `generic_section_detected`
- `constraint_not_used`
- `requirements_inferred`
- `no_technical_stack_specified`

These are heuristics. Do not oversell them as intelligence.

**Future direction (not v1):** Clicking an assumption should let the user correct it and trigger regeneration of affected sections. Do not build this in v1 — but do not build anything that makes it impossible later.

---

## 6. Scope

**v1 task types (PM vertical only):**
- `write_prd`
- `review_flow`
- `edge_cases`
- `break_into_tickets`

Do not expand task type scope unless the core loop with these four is working and validated. Horizontal breadth creates false progress.

**Not in v1:**
- Real-time multiplayer
- CRDT complexity
- Broad third-party integrations
- Agentic pipelines
- Plugin platform architecture
- Mobile layout

The architecture should remain extensible. Just don't build the extensions yet.

---

## 7. Immediate Fixes (not optional)

These are thesis-level issues, not polish:

**7.1 Constraint inconsistency**
Generation must derive the full constraint set from active constraint-role `ContextItem` entries at the time of generation. `task.constraints` is a display/legacy field only. Do not pass stale `task.constraints` to the API as the canonical constraint list.

**7.2 `content_markdown` for AI versions**
AI-generated `ArtifactVersion` records are created with `content_markdown: ""`. This is wrong. `content_markdown` must be derived via `payloadToMarkdown()` at version creation time, for both AI and user-edited versions.

**7.3 Quick Dump**
Quick Dump must remain supported and prominent. At minimum: one large text input that saves as a single context item with `role: input`. Future: assisted conversion into structured context items.

---

## 8. Feature Gate Test

Before implementing any feature, ask these questions. Mostly-no means challenge the feature.

- Does this strengthen the task-to-artifact loop?
- Does this reduce prompt tax on the user?
- Does this reduce compare tax?
- Does this reduce copy-paste tax?
- Does this keep context visible and debuggable?
- Does this preserve the artifact as the main truth?
- Does this make branching more useful?
- Does this strengthen the trust layer?

---

## 9. What Good Looks Like

A user with messy notes, two constraints, and a rough objective should be able to:
1. Create a task in under 60 seconds
2. Generate a specific (not generic) artifact in one shot
3. See immediately what the AI guessed and what's missing
4. Toggle a context item off, regenerate, and see the difference
5. Branch to try an alternative scope
6. Compare the two branches section by section
7. Adopt the better sections into one canonical version
8. Edit one section manually and save without losing anything

If any step in this flow is broken, confusing, or missing — that is a higher priority than any new feature.
