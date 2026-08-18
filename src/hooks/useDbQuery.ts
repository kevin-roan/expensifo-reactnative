import { useCallback, useEffect, useRef, useState } from "react";

import { subscribe, type DbTopic } from "@/db/events";

export type QueryState<T> = {
  data: T | undefined;
  /** True only on the first load, so lists can show a skeleton once. */
  loading: boolean;
  error: Error | null;
  refetch: () => void;
};

/**
 * A comparable key for a dependency list. Values are tagged by type so `1` and
 * `"1"` cannot collide, and a `Date` is compared by its instant rather than by
 * identity — every caller passes primitives, and this keeps it that way if one
 * day someone does not.
 */
function dependencyKey(deps: readonly unknown[]): string {
  return deps
    .map((value) => {
      if (value === null) return "n";
      if (value === undefined) return "u";
      if (value instanceof Date) return `d${value.getTime()}`;
      switch (typeof value) {
        case "string":
          return `s${value}`;
        case "number":
          return `f${value}`;
        case "boolean":
          return `b${value ? 1 : 0}`;
        default:
          return `o${String(value)}`;
      }
    })
    .join("\u0000");
}

/**
 * Runs `query` on mount, whenever `deps` change, and whenever one of `topics`
 * is invalidated. Results arriving out of order are discarded, so a fast
 * refetch never loses to a slow one it replaced.
 *
 * Two details are load-bearing and were both wrong before:
 *
 * - `loading` goes false on FAILURE as well as on success. A screen that keys
 *   its spinner off `loading` used to spin forever the moment a query threw —
 *   which is what a failed database bootstrap looks like on every screen at
 *   once — instead of showing the error it was handed.
 * - The effects here declare honest dependency arrays. The scheduling effect is
 *   keyed on a joined string built from `deps`, not on the caller's array
 *   identity, so nothing has to be hidden behind a lint suppression and the
 *   React Compiler sees the same dependencies the runtime does.
 */
export function useDbQuery<T>(
  query: () => Promise<T>,
  topics: readonly DbTopic[],
  deps: readonly unknown[] = [],
): QueryState<T> {
  const [data, setData] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const queryRef = useRef(query);
  const generation = useRef(0);
  // Starts false and is raised by the mount effect below, which is declared
  // before every effect that can start a query — so a result can never be
  // applied to a tree that was torn down before it arrived, and a remount
  // (StrictMode's double invoke, a tab coming back) raises it again.
  const mounted = useRef(false);

  // Kept current after each commit, and before the effects that read it: the
  // ref is up to date by the time a refetch runs, without making `query`'s
  // identity a dependency of anything.
  useEffect(() => {
    queryRef.current = query;
  });

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(() => {
    const current = ++generation.current;
    queryRef.current().then(
      (result) => {
        if (!mounted.current || current !== generation.current) return;
        setData(result);
        setError(null);
        setLoading(false);
      },
      (cause: unknown) => {
        if (!mounted.current || current !== generation.current) return;
        setError(cause instanceof Error ? cause : new Error(String(cause)));
        // A failed read is a finished read. Leaving this true left every
        // screen that gates on `loading` spinning for the rest of the session.
        setLoading(false);
      },
    );
  }, []);

  // `deps` is the caller's array; a joined key is what actually changed, so the
  // dependency list can be honest about it.
  const depsKey = dependencyKey(deps);
  useEffect(() => {
    run();
  }, [depsKey, run]);

  const topicKey = topics.join(",");
  useEffect(() => {
    const wanted = topicKey.split(",");
    return subscribe((changed) => {
      if (changed.some((topic) => wanted.includes(topic))) run();
    });
  }, [topicKey, run]);

  return { data, loading, error, refetch: run };
}
