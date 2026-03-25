import { create } from "zustand";
import { v4 as uuid } from "uuid";
import type {
  Artifact,
  ArtifactVersion,
  Branch,
  Assumption,
  MissingInfo,
  GenerationRun,
} from "@/lib/types/domain";
import type { TaskType } from "@/lib/types/enums";
import { getCollection, setCollection } from "./storage";

interface ArtifactStore {
  artifacts: Artifact[];
  versions: ArtifactVersion[];
  branches: Branch[];
  assumptions: Assumption[];
  missingInfo: MissingInfo[];
  generationRuns: GenerationRun[];
  hydrated: boolean;

  hydrate: () => void;

  // Artifacts
  createArtifact: (taskId: string, artifactType: TaskType) => Artifact;
  getArtifactByTask: (taskId: string) => Artifact | undefined;

  // Versions
  createVersion: (params: {
    artifact_id: string;
    branch_id: string;
    parent_version_id: string | null;
    title: string;
    task_type: TaskType;
    structured_payload: Record<string, unknown>;
    content_json: unknown;
    content_markdown: string;
    generation_summary?: string;
    created_by: "ai" | "user";
  }) => ArtifactVersion;
  getVersionsByBranch: (branchId: string) => ArtifactVersion[];
  getVersion: (id: string) => ArtifactVersion | undefined;
  updateVersion: (id: string, updates: Partial<ArtifactVersion>) => void;
  setCurrentVersion: (artifactId: string, versionId: string) => void;

  // Branches
  createBranch: (params: {
    task_id: string;
    name: string;
    source_version_id: string | null;
    is_primary?: boolean;
  }) => Branch;
  getBranchesByTask: (taskId: string) => Branch[];
  getBranch: (id: string) => Branch | undefined;

  // Assumptions
  setAssumptions: (
    taskId: string,
    versionId: string,
    items: { text: string; severity: string; type?: string }[]
  ) => void;
  getAssumptionsByVersion: (versionId: string) => Assumption[];

  // Missing Info
  setMissingInfo: (
    taskId: string,
    versionId: string,
    items: { text: string; severity: string }[]
  ) => void;
  getMissingInfoByVersion: (versionId: string) => MissingInfo[];

  // Generation Runs
  createGenerationRun: (params: Omit<GenerationRun, "id">) => GenerationRun;
  updateGenerationRun: (id: string, updates: Partial<GenerationRun>) => void;
  getRunsByTask: (taskId: string) => GenerationRun[];
}

function persist(state: ArtifactStore) {
  setCollection("artifacts", state.artifacts);
  setCollection("versions", state.versions);
  setCollection("branches", state.branches);
  setCollection("assumptions", state.assumptions);
  setCollection("missing_info", state.missingInfo);
  setCollection("generation_runs", state.generationRuns);
}

export const useArtifactStore = create<ArtifactStore>((set, get) => ({
  artifacts: [],
  versions: [],
  branches: [],
  assumptions: [],
  missingInfo: [],
  generationRuns: [],
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return;
    set({
      artifacts: getCollection("artifacts"),
      versions: getCollection("versions"),
      branches: getCollection("branches"),
      assumptions: getCollection("assumptions"),
      missingInfo: getCollection("missing_info"),
      generationRuns: getCollection("generation_runs"),
      hydrated: true,
    });
  },

  // Artifacts
  createArtifact: (taskId, artifactType) => {
    const artifact: Artifact = {
      id: uuid(),
      task_id: taskId,
      artifact_type: artifactType,
      current_version_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const state = { ...get(), artifacts: [...get().artifacts, artifact] };
    set(state);
    persist(state);
    return artifact;
  },

  getArtifactByTask: (taskId) => get().artifacts.find((a) => a.task_id === taskId),

  // Versions
  createVersion: (params) => {
    const version: ArtifactVersion = {
      id: uuid(),
      ...params,
      created_at: new Date().toISOString(),
    };
    const versions = [...get().versions, version];
    const artifacts = get().artifacts.map((a) =>
      a.id === params.artifact_id
        ? { ...a, current_version_id: version.id, updated_at: new Date().toISOString() }
        : a
    );
    const state = { ...get(), versions, artifacts };
    set(state);
    persist(state);
    return version;
  },

  getVersionsByBranch: (branchId) =>
    get()
      .versions.filter((v) => v.branch_id === branchId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),

  getVersion: (id) => get().versions.find((v) => v.id === id),

  updateVersion: (id, updates) => {
    const versions = get().versions.map((v) =>
      v.id === id ? { ...v, ...updates } : v
    );
    const state = { ...get(), versions };
    set(state);
    persist(state);
  },

  setCurrentVersion: (artifactId, versionId) => {
    const artifacts = get().artifacts.map((a) =>
      a.id === artifactId
        ? { ...a, current_version_id: versionId, updated_at: new Date().toISOString() }
        : a
    );
    const state = { ...get(), artifacts };
    set(state);
    persist(state);
  },

  // Branches
  createBranch: (params) => {
    const branch: Branch = {
      id: uuid(),
      task_id: params.task_id,
      name: params.name,
      source_version_id: params.source_version_id,
      is_primary: params.is_primary ?? false,
      created_at: new Date().toISOString(),
    };
    const branches = [...get().branches, branch];
    const state = { ...get(), branches };
    set(state);
    persist(state);
    return branch;
  },

  getBranchesByTask: (taskId) => get().branches.filter((b) => b.task_id === taskId),
  getBranch: (id) => get().branches.find((b) => b.id === id),

  // Assumptions
  setAssumptions: (taskId, versionId, items) => {
    const filtered = get().assumptions.filter((a) => a.artifact_version_id !== versionId);
    const newItems: Assumption[] = items.map((item) => ({
      id: uuid(),
      task_id: taskId,
      artifact_version_id: versionId,
      text: item.text,
      severity: item.severity as Assumption["severity"],
      type: item.type || "general",
      created_at: new Date().toISOString(),
    }));
    const assumptions = [...filtered, ...newItems];
    const state = { ...get(), assumptions };
    set(state);
    persist(state);
  },

  getAssumptionsByVersion: (versionId) =>
    get().assumptions.filter((a) => a.artifact_version_id === versionId),

  // Missing Info
  setMissingInfo: (taskId, versionId, items) => {
    const filtered = get().missingInfo.filter(
      (m) => m.artifact_version_id !== versionId
    );
    const newItems: MissingInfo[] = items.map((item) => ({
      id: uuid(),
      task_id: taskId,
      artifact_version_id: versionId,
      text: item.text,
      severity: item.severity as MissingInfo["severity"],
      created_at: new Date().toISOString(),
    }));
    const missingInfo = [...filtered, ...newItems];
    const state = { ...get(), missingInfo };
    set(state);
    persist(state);
  },

  getMissingInfoByVersion: (versionId) =>
    get().missingInfo.filter((m) => m.artifact_version_id === versionId),

  // Generation Runs
  createGenerationRun: (params) => {
    const run: GenerationRun = { id: uuid(), ...params };
    const generationRuns = [...get().generationRuns, run];
    const state = { ...get(), generationRuns };
    set(state);
    persist(state);
    return run;
  },

  updateGenerationRun: (id, updates) => {
    const generationRuns = get().generationRuns.map((r) =>
      r.id === id ? { ...r, ...updates } : r
    );
    const state = { ...get(), generationRuns };
    set(state);
    persist(state);
  },

  getRunsByTask: (taskId) => get().generationRuns.filter((r) => r.task_id === taskId),
}));
