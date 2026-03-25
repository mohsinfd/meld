"use client";

import { useState, useEffect, useCallback } from "react";
import type { SectionConfig } from "./section-config";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface SectionEditorProps {
  sections: SectionConfig[];
  payload: Record<string, unknown>;
  onSave: (updatedPayload: Record<string, unknown>) => void;
}

export function SectionEditor({ sections, payload, onSave }: SectionEditorProps) {
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [localPayload, setLocalPayload] = useState(payload);

  useEffect(() => {
    setLocalPayload(payload);
  }, [payload]);

  const startEdit = (key: string) => {
    const value = localPayload[key];
    if (Array.isArray(value)) {
      // Check if it's a nested structure
      if (value.length > 0 && typeof value[0] === "object") {
        setEditValue(JSON.stringify(value, null, 2));
      } else {
        setEditValue(value.join("\n"));
      }
    } else {
      setEditValue(String(value || ""));
    }
    setEditingKey(key);
  };

  const saveEdit = useCallback(() => {
    if (!editingKey) return;
    const section = sections.find((s) => s.key === editingKey);
    if (!section) return;

    let newValue: unknown;
    if (section.type === "list") {
      newValue = editValue
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
    } else if (section.type === "nested_list" || section.type === "ticket_list") {
      try {
        newValue = JSON.parse(editValue);
      } catch {
        newValue = localPayload[editingKey];
      }
    } else {
      newValue = editValue;
    }

    const updated = { ...localPayload, [editingKey]: newValue };
    setLocalPayload(updated);
    setEditingKey(null);
    onSave(updated);
  }, [editingKey, editValue, localPayload, onSave, sections]);

  // Keyboard shortcut: Cmd+S to save
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        if (editingKey) saveEdit();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [editingKey, saveEdit]);

  return (
    <div className="space-y-6">
      {sections.map((section) => {
        const value = localPayload[section.key];
        const isEditing = editingKey === section.key;

        return (
          <div key={section.key} className="group">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
                {section.label}
              </h3>
              {!isEditing && (
                <button
                  onClick={() => startEdit(section.key)}
                  className="text-xs text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  Edit
                </button>
              )}
            </div>

            {isEditing ? (
              <div className="space-y-2">
                <Textarea
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="min-h-[100px] text-sm font-mono"
                  autoFocus
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={saveEdit}>
                    Save
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditingKey(null)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="cursor-pointer" onClick={() => startEdit(section.key)}>
                {renderSection(section, value)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function renderSection(section: SectionConfig, value: unknown) {
  if (!value || (Array.isArray(value) && value.length === 0)) {
    return (
      <p className="text-sm text-muted-foreground italic">Empty</p>
    );
  }

  if (section.type === "text") {
    return <p className="text-sm whitespace-pre-wrap">{String(value)}</p>;
  }

  if (section.type === "list") {
    const items = Array.isArray(value) ? value : [];
    return (
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li key={i} className="text-sm flex gap-2">
            <span className="text-muted-foreground shrink-0">•</span>
            <span>{String(item)}</span>
          </li>
        ))}
      </ul>
    );
  }

  if (section.type === "nested_list") {
    const categories = Array.isArray(value) ? value : [];
    return (
      <div className="space-y-3">
        {categories.map((cat, i) => {
          const c = cat as { name: string; cases: string[] };
          return (
            <div key={i}>
              <h4 className="text-sm font-medium mb-1">{c.name}</h4>
              <ul className="space-y-0.5 pl-3">
                {(c.cases || []).map((item, j) => (
                  <li key={j} className="text-sm flex gap-2">
                    <span className="text-muted-foreground shrink-0">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    );
  }

  if (section.type === "ticket_list") {
    const tickets = Array.isArray(value) ? value : [];
    return (
      <div className="space-y-4">
        {tickets.map((t, i) => {
          const ticket = t as {
            title: string;
            description: string;
            acceptance_criteria: string[];
            dependencies: string[];
            priority: string;
            open_questions: string[];
          };
          return (
            <div key={i} className="border rounded-md p-3 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{ticket.title}</span>
                <Badge
                  variant={
                    ticket.priority === "high"
                      ? "destructive"
                      : ticket.priority === "medium"
                        ? "secondary"
                        : "outline"
                  }
                  className="text-[10px]"
                >
                  {ticket.priority}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{ticket.description}</p>
              {ticket.acceptance_criteria?.length > 0 && (
                <div>
                  <span className="text-xs font-medium">Acceptance Criteria</span>
                  <ul className="mt-0.5">
                    {ticket.acceptance_criteria.map((ac, j) => (
                      <li key={j} className="text-xs flex gap-1.5">
                        <span className="text-muted-foreground">☐</span>
                        <span>{ac}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {ticket.dependencies?.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  Deps: {ticket.dependencies.join(", ")}
                </p>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return <p className="text-sm">{JSON.stringify(value)}</p>;
}
