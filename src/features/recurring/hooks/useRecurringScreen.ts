import { useCallback, useMemo } from "react";
import { router } from "expo-router";

import { getPatterns, type RecurringPattern } from "@/db/repositories/recurring";
import { useDbQuery } from "@/hooks/useDbQuery";
import { useFormatSettings } from "@/store/preferences";

import { buildPatternGroups } from "../utils/patternGroups";

type PatternsPayload = {
  patterns: RecurringPattern[];
};

const EMPTY_PAYLOAD: PatternsPayload = { patterns: [] };

/**
 * The recurrent-records page: every pattern, grouped by period, plus the
 * delete that keeps history.
 */
export function useRecurringScreen() {
  const settings = useFormatSettings();

  const query = useDbQuery<PatternsPayload>(
    async () => ({ patterns: await getPatterns() }),
    ["recurring"],
    [],
  );

  const payload = query.data ?? EMPTY_PAYLOAD;

  const groups = useMemo(
    () => buildPatternGroups({ patterns: payload.patterns, settings }),
    [payload.patterns, settings],
  );

  /**
   * The editor is reached by the pattern's own id, with `patternId` alongside
   * it so the editor can tell a pattern apart from a record without having to
   * guess from the id's shape.
   */
  const openPattern = useCallback((id: string) => {
    router.push({ pathname: "/record/[id]", params: { id, patternId: id } });
  }, []);

  return {
    groups,
    loading: query.loading,
    openPattern,
  };
}
