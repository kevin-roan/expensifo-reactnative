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
 * Runs `query` on mount, whenever `deps` change, and whenever one of `topics`
 * is invalidated. Results arriving out of order are discarded, so a fast
 * refetch never loses to a slow one it replaced.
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
  const mounted = useRef(true);

  // Declared before the effect that calls `run`, so the ref is current by the
  // time a refetch reads it — without making `query`'s identity a dependency.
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
        setLoading(false);
      },
    );
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(run, deps);

  const topicKey = topics.join(",");
  useEffect(
    () =>
      subscribe((changed) => {
        if (changed.some((topic) => topics.includes(topic))) run();
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [topicKey, run],
  );

  return { data, loading, error, refetch: run };
}
