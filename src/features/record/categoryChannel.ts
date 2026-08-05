import type { RecordCategory } from "@/db/repositories/records";

/**
 * The category picker is a pushed route, and expo-router has no return value.
 * The picker drops its choice here and pops; the editor collects it when it
 * regains focus. A single slot, consumed once, so a stale pick can never be
 * applied twice.
 */
let pending: RecordCategory | null = null;

export function setPickedCategory(category: RecordCategory): void {
  pending = category;
}

export function takePickedCategory(): RecordCategory | null {
  const picked = pending;
  pending = null;
  return picked;
}
