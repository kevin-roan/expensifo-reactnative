import { useCallback, useState } from "react";
import { Alert } from "react-native";

import { deleteRecordsInBatch, duplicateRecordsInBatch } from "@/db/repositories/records";

export type RecordsSelection = {
  active: boolean;
  ids: number[];
  count: number;
  isSelected: (id: number) => boolean;
  enter: (id: number) => void;
  toggle: (id: number) => void;
  selectAll: (ids: readonly number[]) => void;
  exit: () => void;
  deleteSelected: () => Promise<void>;
  duplicateSelected: () => Promise<void>;
};

/**
 * Select mode and its two batch actions.
 *
 * Each action leaves select mode immediately and then runs against the
 * repository — the list refreshes on its own, because every repository write
 * invalidates the `records` topic the screen's query subscribes to.
 */
export function useRecordsSelection(): RecordsSelection {
  const [active, setActive] = useState(false);
  const [ids, setIds] = useState<number[]>([]);

  const exit = useCallback(() => {
    setActive(false);
    setIds([]);
  }, []);

  const run = useCallback(
    async (action: (selected: number[]) => Promise<void>) => {
      const selected = ids;
      exit();
      if (selected.length === 0) return;
      try {
        await action(selected);
      } catch (cause) {
        // Select mode has already closed by now, so a failure that says
        // nothing looks exactly like a batch that succeeded.
        Alert.alert(
          "The records were not changed",
          cause instanceof Error && cause.message.length > 0
            ? cause.message
            : "The database refused the change.",
        );
      }
    },
    [ids, exit],
  );

  return {
    active,
    ids,
    count: ids.length,
    isSelected: (id: number) => ids.includes(id),
    enter: (id: number) => {
      setActive(true);
      setIds([id]);
    },
    toggle: (id: number) =>
      setIds((current) =>
        current.includes(id)
          ? current.filter((candidate) => candidate !== id)
          : [...current, id],
      ),
    selectAll: (all: readonly number[]) => setIds([...all]),
    exit,
    deleteSelected: () => run(deleteRecordsInBatch),
    duplicateSelected: () => run(duplicateRecordsInBatch),
  };
}
