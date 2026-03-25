import { create } from "zustand";
import { v4 as uuid } from "uuid";
import type { Task } from "@/lib/types/domain";
import { TaskStatus } from "@/lib/types/enums";
import type { TaskType } from "@/lib/types/enums";
import { getCollection, setCollection } from "./storage";

const COLLECTION = "tasks";

interface TaskStore {
  tasks: Task[];
  hydrated: boolean;
  hydrate: () => void;
  createTask: (params: {
    title: string;
    task_type: TaskType;
    objective: string;
    constraints: string[];
  }) => Task;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  getTask: (id: string) => Task | undefined;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return;
    const tasks = getCollection<Task>(COLLECTION);
    set({ tasks, hydrated: true });
  },

  createTask: (params) => {
    const now = new Date().toISOString();
    const task: Task = {
      id: uuid(),
      title: params.title,
      task_type: params.task_type,
      objective: params.objective,
      constraints: params.constraints,
      status: TaskStatus.DRAFT,
      created_at: now,
      updated_at: now,
    };
    const tasks = [...get().tasks, task];
    set({ tasks });
    setCollection(COLLECTION, tasks);
    return task;
  },

  updateTask: (id, updates) => {
    const tasks = get().tasks.map((t) =>
      t.id === id ? { ...t, ...updates, updated_at: new Date().toISOString() } : t
    );
    set({ tasks });
    setCollection(COLLECTION, tasks);
  },

  deleteTask: (id) => {
    const tasks = get().tasks.filter((t) => t.id !== id);
    set({ tasks });
    setCollection(COLLECTION, tasks);
  },

  getTask: (id) => get().tasks.find((t) => t.id === id),
}));
