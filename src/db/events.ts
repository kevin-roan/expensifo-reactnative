/**
 * Invalidation bus. Repositories announce what they changed; `useDbQuery`
 * re-runs the queries that declared a dependency on those topics. This keeps
 * screens in sync without a client-side cache to reason about.
 */

export const DB_TOPICS = [
  "records",
  "categories",
  "wallets",
  "tags",
  "profiles",
  "recurring",
  "currencies",
  "preferences",
  "backups",
] as const;

export type DbTopic = (typeof DB_TOPICS)[number];

type Listener = (topics: readonly DbTopic[]) => void;

const listeners = new Set<Listener>();

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Announces a change. Every dependent query refetches. */
export function invalidate(...topics: DbTopic[]): void {
  for (const listener of [...listeners]) listener(topics);
}

/**
 * Topics that must be invalidated together. Writing a record moves wallet
 * balances and category usage, so a caller only has to name the obvious one.
 */
const cascades: Partial<Record<DbTopic, DbTopic[]>> = {
  records: ["records", "wallets", "categories", "tags"],
  // Renaming, retyping, archiving or deleting a category rewrites or removes
  // the records and patterns filed under it, which moves wallet balances too.
  categories: ["categories", "records", "wallets", "recurring", "tags"],
  recurring: ["recurring", "records", "wallets"],
  profiles: ["profiles", "records", "wallets", "recurring"],
  currencies: ["currencies", "wallets", "records"],
};

export function invalidateWithCascade(topic: DbTopic): void {
  invalidate(...(cascades[topic] ?? [topic]));
}
