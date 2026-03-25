export const ONBOARDING_STEPS = [
  {
    id: "welcome",
    title: "Welcome to Meld",
    description:
      "Meld helps you turn messy ideas into clean, structured documents — like PRDs, flow reviews, edge case lists, and ticket breakdowns. You give it your notes and goals, it gives you back a real working document you can edit, version, and compare.",
    example: null,
  },
  {
    id: "what-is-task",
    title: "What's a Task?",
    description:
      'A task is a single job you want done. Think of it like saying: "I need a PRD for this feature" or "Break this project into tickets." You pick the type of job, describe what you want, and Meld generates a structured document for you.',
    example:
      'Example: You pick "Write PRD", type "Build a referral program for our mobile app", and Meld writes a full PRD with goals, requirements, edge cases, and open questions.',
  },
  {
    id: "task-types",
    title: "The 4 Task Types",
    description:
      "Each task type produces a different kind of document:\n\n• Write PRD — A full product requirements doc with goals, user stories, requirements, and more.\n\n• Review Flow — A structured critique of a feature, flow, or design you paste in.\n\n• Generate Edge Cases — A list of things that could go wrong: empty states, errors, permission issues, validation gaps.\n\n• Break into Tickets — Turns a feature into a list of engineering tickets with descriptions, acceptance criteria, and priority.",
    example:
      'Example: You have a Figma flow for checkout. Paste the flow description, pick "Review Flow", and get back a list of UX issues, business risks, and suggested improvements.',
  },
  {
    id: "context-items",
    title: "Context = Your Inputs",
    description:
      'Context items are the information you feed into the task. Notes, specs, requirements, screenshots descriptions, code snippets — anything relevant. Each one gets a label (so you remember what it is) and a role:\n\n• Goal — What you\'re trying to achieve\n• Constraint — Rules or limits ("must ship by Friday", "no new dependencies")\n• Reference — Background info, docs, prior art\n• Input — The main thing being worked on (a flow, a spec, a feature description)\n• Example — Something to model the output after\n• Source of Truth — The authoritative document for this work',
    example:
      'Example: For a PRD task, you might add:\n— Label: "Product brief", Role: Input, Content: your rough feature notes\n— Label: "Must use existing auth", Role: Constraint\n— Label: "Competitor feature", Role: Reference, Content: what a competitor does',
  },
  {
    id: "context-toggles",
    title: "Toggle Context On/Off",
    description:
      "Every context item has an on/off switch. This is powerful: if the output doesn't look right, you can turn individual items off and regenerate to see what changes. It's like debugging your inputs instead of rewriting your entire prompt.",
    example:
      'Example: Your PRD mentions mobile-only constraints you didn\'t want. Turn off the context item labeled "Mobile requirements" and regenerate. The new output won\'t include those constraints.',
  },
  {
    id: "quick-dump",
    title: "Quick Dump",
    description:
      "Don't want to organize your notes into separate items? Use Quick Dump. Paste everything — messy notes, email threads, bullet points, whatever — into one box. Meld saves it as a single context item. You can always break it into separate items later.",
    example:
      "Example: Copy-paste your Slack thread about the feature, your manager's email with requirements, and your own scribbled notes. All in one box. Hit create.",
  },
  {
    id: "the-workspace",
    title: "The Workspace (3 Panels)",
    description:
      "After creating a task, you land in the workspace. It has three panels:\n\n• Left panel — Your task info, context items (with toggles), branches, and version history.\n\n• Center panel — The document itself. This is the main event. After you generate, your structured document appears here and you can edit any section.\n\n• Right panel — The Generate button, plus assumptions, missing info, quality flags, and branch controls.",
    example: null,
  },
  {
    id: "generate",
    title: "Generating Your Document",
    description:
      'Click "Generate" in the right panel. Meld takes your objective, constraints, and all active context items, assembles them into a task-specific prompt, and returns a structured document — not a wall of text. Each section (Goals, Requirements, Edge Cases, etc.) appears as its own editable block.',
    example:
      'Example: You click Generate on a PRD task. You see skeleton sections loading, then each section fills in: Title, Summary, Problem Statement, Goals, Non-Goals, User Stories, Requirements, Edge Cases, Analytics, Dependencies, Rollout, Open Questions.',
  },
  {
    id: "editing",
    title: "Editing Sections",
    description:
      "Hover over any section and click \"Edit\" (or just click the section text). You'll get a text area where you can change anything. Lists show one item per line. Click Save or press Ctrl+S / Cmd+S. Every save creates a new version — your previous work is never lost.",
    example:
      'Example: The AI wrote "Target User: Product managers at mid-size SaaS companies." You click it, change it to "Target User: Series A startup founders who are also the PM." Save. A new version is created. The old one is still in your version history.',
  },
  {
    id: "assumptions",
    title: "Assumptions & Missing Info",
    description:
      "Every time Meld generates a document, it tells you what it assumed and what it didn't know. This appears in the right panel.\n\n• Assumptions — Things the AI guessed because you didn't specify them. Marked with severity (high = likely wrong, low = reasonable guess).\n\n• Missing Information — Things that would make the output better if you provided them.\n\n• Quality Flags — Warnings like \"insufficient context\" or \"requirements were inferred.\"",
    example:
      'Example: You get a PRD and the right panel shows:\n— Assumption (medium): "Assumed web-only, no native mobile"\n— Missing (high): "No analytics platform specified"\n— Quality flag: "requirements_inferred"\n\nThis tells you exactly what to add to your context and regenerate.',
  },
  {
    id: "versions",
    title: "Versions (Your Safety Net)",
    description:
      "Every generation and every manual save creates a version. You can see all versions in the left panel under your current branch. Click any version to view it. You can always go back. Nothing is ever overwritten or lost.",
    example:
      "Example: You generate a PRD (version 1), edit the goals (version 2), regenerate with new context (version 3). All three are in the left panel. Click version 1 to see what the original looked like.",
  },
  {
    id: "branching",
    title: "Branches (Explore Alternatives)",
    description:
      'Branches let you try different directions without losing your current work. Click "Create Branch" in the right panel, give it a name, and you get a copy of your current document. Generate or edit on the branch — it won\'t affect your main version.',
    example:
      'Example: Your PRD is done but you want to explore a simpler v1 scope. Create a branch called "MVP scope", regenerate with a constraint "only core features, no nice-to-haves." Now you have two versions of the PRD on different branches.',
  },
  {
    id: "compare",
    title: "Compare & Adopt",
    description:
      'Click "Compare Branches" to see two versions side by side. Sections that differ are highlighted. You can adopt individual sections from one version into another — like cherry-picking the best parts of each.',
    example:
      'Example: Your "main" branch has better Requirements but your "MVP scope" branch has better Rollout Considerations. In the compare view, adopt the Rollout section from MVP into main. Done — best of both.',
  },
  {
    id: "tips",
    title: "Tips for Best Results",
    description:
      "• Be specific in your objective. \"Build a referral program\" is okay. \"Build a referral program for our React Native app that gives 10% cashback to referrer and referee\" is much better.\n\n• Add constraints. They prevent generic output. \"Must integrate with Stripe\", \"No new microservices\", \"Ship in 2 weeks.\"\n\n• Use context roles. Marking something as a Constraint vs. a Reference changes how the AI uses it.\n\n• Check assumptions after every generation. They tell you where the output might be wrong.\n\n• Branch freely. It's cheap. Explore different angles, then compare and adopt the best parts.",
    example: null,
  },
] as const;

export const STORAGE_KEY = "meld_onboarding_dismissed";

export function isOnboardingDismissed(): boolean {
  if (typeof window === "undefined") return true;
  return localStorage.getItem(STORAGE_KEY) === "true";
}

export function dismissOnboarding(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, "true");
}

export function resetOnboarding(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}
