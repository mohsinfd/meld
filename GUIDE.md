# Meld — User Guide

## What is Meld?

Meld turns your messy product notes into clean, structured documents. You tell it what you need (a PRD, a flow review, edge cases, or tickets), give it your context, and it gives you back a real, editable document — not a chat reply.

Think of it as a drafting assistant that works the way product people actually think: in structured documents, not conversations.

---

## The Basics

### Step 1: Create a Task

Go to the dashboard and click **New Task**. A "task" is just a single job you want done.

Pick one of four types:

| Type | What it does | When to use it |
|------|-------------|----------------|
| **Write PRD** | Generates a full product requirements document | You need a spec for a new feature or product |
| **Review Flow** | Gives a structured critique of a flow or design | You have a user flow and want it torn apart constructively |
| **Generate Edge Cases** | Surfaces edge cases, error states, and gaps | You want to know what could go wrong before building |
| **Break into Tickets** | Turns a feature into engineering tickets | You need to hand off work to a dev team |

### Step 2: Describe Your Objective

Write what you want in plain English. Be specific — the more detail you give, the better the output.

**Bad:** "Write a PRD for notifications"

**Good:** "Write a PRD for a push notification system for our React Native e-commerce app. Users should get order updates, price drop alerts, and abandoned cart reminders. Must integrate with Firebase Cloud Messaging."

### Step 3: Add Constraints

Constraints are rules the output must follow. One per line. They prevent generic, hand-wavy results.

**Examples:**
- Must use existing Node.js backend, no new services
- Ship within a 2-week sprint
- iOS and Android only, no web
- Cannot change the existing database schema
- Must comply with GDPR

### Step 4: Add Context

Context items are the information you feed in. Each one has:

- **Label** — A short name so you remember what it is
- **Role** — How the AI should treat this information:
  - **Goal** — What you're trying to achieve
  - **Constraint** — Rules or limits
  - **Reference** — Background docs, competitor examples, prior art
  - **Input** — The main thing being worked on (the flow, the spec, the feature description)
  - **Example** — Something to model the output after
  - **Source of Truth** — The authoritative document that overrides everything else

**Example setup for a PRD task:**
- Label: "Feature brief", Role: Input — your rough notes about what you want to build
- Label: "Competitor: Notion AI", Role: Reference — how a competitor does something similar
- Label: "Must use Stripe", Role: Constraint — a technical requirement
- Label: "Last quarter's PRD", Role: Example — a PRD you liked and want the style to match

### Step 4b: Quick Dump (Alternative)

Don't want to organize right now? Use **Quick Dump**. Paste everything — Slack messages, email threads, bullet points, meeting notes — into one big text box. Meld saves it as a single context item. You can break it into separate items later.

---

## The Workspace

After creating a task, you land in the workspace. It has three panels:

```
┌──────────────┬──────────────────────────┬───────────────┐
│  LEFT PANEL  │      CENTER PANEL        │  RIGHT PANEL  │
│              │                          │               │
│  Task info   │   Your document          │  Generate     │
│  Context     │   (the main event)       │  Assumptions  │
│  Branches    │                          │  Missing info │
│  Versions    │                          │  Quality flags│
│              │                          │  Branches     │
└──────────────┴──────────────────────────┴───────────────┘
```

### Left Panel
- **Task info** — Your objective, type, and constraints
- **Context items** — Grouped by role, each with an on/off toggle
- **Branches** — Different versions of your document (like git branches)
- **Versions** — History of every save and generation

### Center Panel
- **Before generating:** Empty state telling you to click Generate
- **After generating:** Your structured document with editable sections

### Right Panel
- **Generate / Regenerate button** — Creates or re-creates your document
- **Assumptions** — Things the AI guessed (because you didn't specify)
- **Missing Information** — Things that would improve the output
- **Quality Flags** — Warnings about output quality
- **Branch Controls** — Create branches, compare versions

---

## Generating Your Document

Click **Generate** in the right panel. Here's what happens:

1. Meld takes your objective + constraints + all active context items
2. It builds a task-specific prompt (not a generic one)
3. The AI returns a structured JSON document
4. Meld validates it and renders each section as an editable block

You'll see skeleton sections loading while it works. When done, the center panel fills with your document.

---

## Editing

Click any section (or hover and click "Edit") to modify it.

- **Text sections** (like Summary, Problem Statement): Edit as plain text
- **List sections** (like Goals, Requirements): One item per line
- **Complex sections** (like Tickets): Edit as JSON

Press **Ctrl+S** (or **Cmd+S** on Mac) to save. Every save creates a new version — your old work is never lost.

---

## Assumptions, Missing Info & Quality Flags

After every generation, check the right panel. This is how you know what might be wrong.

### Assumptions
Things the AI assumed because you didn't say otherwise. Each has a severity level:
- **High** (!! in red) — Probably wrong. You should fix this.
- **Medium** (! in yellow) — Reasonable guess but might not match your situation.
- **Low** (· in gray) — Safe assumption, but noted for transparency.

**Example:** "Assumed web-only deployment, no native mobile apps" (medium)

### Missing Information
Things that would make the output better if you provided them.

**Example:** "No analytics platform specified — events are generic" (high)

### Quality Flags
Automated warnings about the output:
- `insufficient_context` — Not enough info to be specific
- `generic_section_detected` — A section feels like filler
- `requirements_inferred` — Requirements were guessed, not stated
- `constraint_not_used` — You provided a constraint that wasn't reflected
- `no_technical_stack_specified` — Tech decisions were guessed

**What to do:** Add more context items addressing the gaps, then click **Regenerate**.

---

## Context Toggles (Debugging Your Inputs)

Every context item has an on/off switch in the left panel. This is one of Meld's most powerful features.

**The idea:** If the output is wrong, don't rewrite your prompt. Instead, toggle context items on/off and regenerate. This lets you figure out which input is causing the problem.

**Example:** Your PRD keeps mentioning mobile features you didn't ask for. Look at your context items — there's one labeled "Mobile app requirements" that's active. Toggle it off. Regenerate. The mobile stuff disappears.

---

## Versions

Every generation and every manual save creates a version. Find them in the left panel under your current branch.

- Click any version to view it
- The current version is highlighted
- Versions are labeled: "Generated" (AI-created) or "Edited" (you modified it)
- Nothing is ever overwritten

---

## Branching

Branches let you explore different directions without losing work.

### Creating a Branch
1. Click **Create Branch** in the right panel
2. Give it a name (e.g., "MVP scope", "aggressive timeline", "alternative approach")
3. You get a copy of your current document on a new branch

### Switching Branches
Click any branch name in the left panel to switch to it.

### When to Branch
- You want to try a different angle (e.g., "what if we cut scope?")
- A stakeholder wants to see an alternative
- You want to compare two approaches before committing

---

## Comparing Branches

Click **Compare Branches** in the right panel to go to the compare view.

1. Select two versions (from any branch) using the dropdowns
2. You'll see them side by side, section by section
3. Sections that differ are highlighted with a "Changed" badge
4. Click **"Adopt to right"** or **"Adopt to left"** to copy a section from one version to the other

**Example:** Your "main" branch has great Requirements but your "MVP" branch has better Rollout Considerations. In compare view, adopt the Rollout section from MVP into main. Now you have the best of both.

---

## Tips for Best Results

1. **Be specific in your objective.** "Build notifications" → bad. "Build push notifications for our React Native e-commerce app with order updates and price alerts via FCM" → good.

2. **Add constraints.** They're the difference between generic output and something you can actually use.

3. **Use context roles.** Marking something as a Constraint vs. a Reference changes how the AI uses it.

4. **Check assumptions after every generation.** They tell you where the output might be wrong and what to add.

5. **Toggle context to debug.** If the output has something wrong, don't rewrite everything. Turn items on/off and regenerate.

6. **Branch freely.** It costs nothing. Explore two angles, compare, adopt the best parts.

7. **Save after editing.** Ctrl+S / Cmd+S. Versions are free. Never worry about losing work.

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Ctrl+S / Cmd+S | Save current edit (creates new version) |

---

## Glossary

| Term | Plain English |
|------|--------------|
| **Task** | A single job ("write a PRD", "review this flow") |
| **Artifact** | The document Meld generates for your task |
| **Context Item** | A piece of information you feed in (notes, specs, requirements) |
| **Branch** | A parallel version of your document for exploring alternatives |
| **Version** | A saved snapshot — every save and generation creates one |
| **Assumption** | Something the AI guessed because you didn't specify it |
| **Missing Info** | Something the AI thinks would improve the output |
| **Quality Flag** | An automated warning about output quality |
| **Structured Payload** | The raw data behind your document (you don't need to touch this) |
