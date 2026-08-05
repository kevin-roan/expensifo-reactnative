import { router } from "expo-router";

import type { CategoryKind } from "@/db/enums";

/**
 * Every statistics route takes its period as epoch-millisecond params, so a
 * nested view re-queries the database rather than carrying records across the
 * navigator.
 */

export type DrillTarget = {
  /** Category name or tag text. */
  name: string;
  kind: "category" | "tag";
  categoryKind: CategoryKind | null;
  from: Date;
  to: Date;
  title: string;
};

const toParams = (target: DrillTarget) => ({
  id: target.name,
  kind: target.kind,
  categoryKind: target.categoryKind ?? "",
  from: String(target.from.getTime()),
  to: String(target.to.getTime()),
  title: target.title,
});

/** The records drill-down for a category or tag. */
export function openDrillRecords(target: DrillTarget): void {
  router.push({ pathname: "/statistics/[id]", params: toParams(target) });
}

/**
 * The balance drill-down, reachable only from the balance tab. `/statistics/balance`
 * has no `[id]` segment, so the bucket travels as a plain `name` query param.
 */
export function openDrillBalance(target: DrillTarget): void {
  const { id, ...rest } = toParams(target);
  router.push({ pathname: "/statistics/balance", params: { ...rest, name: id } });
}

/** A nested statistics screen scoped to the selected bucket. */
export function openNestedStatistics(from: Date, to: Date, title: string): void {
  router.push({
    pathname: "/statistics",
    params: { from: String(from.getTime()), to: String(to.getTime()), title },
  });
}

/** The record editor. */
export function openRecord(id: number): void {
  router.push(`/record/${id}`);
}
