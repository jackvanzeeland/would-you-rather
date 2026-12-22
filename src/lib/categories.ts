import { CATEGORY_ORDER } from "./theme.ts";
import type { CategoryName } from "./types";

const KEY = "wyr-categories";

/** The categories in a saved value; all of them when nothing usable is saved. */
export function parseCategories(saved: string | null): Set<CategoryName> {
  try {
    const names: unknown = JSON.parse(saved ?? "null");
    if (Array.isArray(names)) {
      const known = CATEGORY_ORDER.filter((name) => names.includes(name));
      if (known.length > 0) return new Set(known);
    }
  } catch {
    // Unreadable: fall through to everything.
  }
  return new Set(CATEGORY_ORDER);
}

export function readSavedCategories(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function saveCategories(selected: Set<CategoryName>): void {
  try {
    localStorage.setItem(KEY, JSON.stringify([...selected]));
  } catch {
    // Storage blocked: the picks just last for this visit.
  }
}
