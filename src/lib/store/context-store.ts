import { create } from "zustand";
import { v4 as uuid } from "uuid";
import type { ContextItem } from "@/lib/types/domain";
import type { ContextItemType, ContextItemRole } from "@/lib/types/enums";
import { getCollection, setCollection } from "./storage";

const COLLECTION = "context_items";

interface ContextStore {
  items: ContextItem[];
  hydrated: boolean;
  hydrate: () => void;
  addItem: (params: {
    task_id: string;
    type: ContextItemType;
    role: ContextItemRole;
    label: string;
    content: string;
    file_url?: string;
  }) => ContextItem;
  updateItem: (id: string, updates: Partial<ContextItem>) => void;
  removeItem: (id: string) => void;
  toggleActive: (id: string) => void;
  getByTask: (taskId: string) => ContextItem[];
  getActiveByTask: (taskId: string) => ContextItem[];
}

export const useContextStore = create<ContextStore>((set, get) => ({
  items: [],
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return;
    const items = getCollection<ContextItem>(COLLECTION);
    set({ items, hydrated: true });
  },

  addItem: (params) => {
    const item: ContextItem = {
      id: uuid(),
      task_id: params.task_id,
      type: params.type,
      role: params.role,
      label: params.label,
      content: params.content,
      file_url: params.file_url,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    const items = [...get().items, item];
    set({ items });
    setCollection(COLLECTION, items);
    return item;
  },

  updateItem: (id, updates) => {
    const items = get().items.map((i) => (i.id === id ? { ...i, ...updates } : i));
    set({ items });
    setCollection(COLLECTION, items);
  },

  removeItem: (id) => {
    const items = get().items.filter((i) => i.id !== id);
    set({ items });
    setCollection(COLLECTION, items);
  },

  toggleActive: (id) => {
    const items = get().items.map((i) =>
      i.id === id ? { ...i, is_active: !i.is_active } : i
    );
    set({ items });
    setCollection(COLLECTION, items);
  },

  getByTask: (taskId) => get().items.filter((i) => i.task_id === taskId),
  getActiveByTask: (taskId) =>
    get().items.filter((i) => i.task_id === taskId && i.is_active),
}));
