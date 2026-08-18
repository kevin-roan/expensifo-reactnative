import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, View } from "react-native";

import { useFabTail } from "@/hooks/useFabTail";
import { useSeedOnChange } from "@/hooks/useSeededState";
import { useTheme, useThemedStyles } from "@/theme";

import type { CategoryRowView } from "../types";
import { DraggableCategoryRow } from "./DraggableCategoryRow";
import { createStyles } from "./ReorderableCategoryList.styles";

type ReorderableCategoryListProps = {
  rows: readonly CategoryRowView[];
  onSelect: (row: CategoryRowView) => void;
  /** Receives the new order, already committed to local state. */
  onReorder: (orderedNames: readonly string[]) => void;
};

/**
 * Drag-to-reorder list, offered only under the "Original" ordering.
 *
 * Rows are positioned absolutely so a drag can slide one past the others; the
 * order lives in React state and the dragged row's neighbours animate to their
 * new slots, while the persisted write happens once, when the finger lifts.
 */
export function ReorderableCategoryList({
  rows,
  onSelect,
  onReorder,
}: ReorderableCategoryListProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  // The floating add button hangs over this tab, so the tail clears it too.
  const fabTail = useFabTail();
  // Must be at least what a `ListRow` with a title AND a caption measures —
  // its own `md` padding top and bottom around a `bodyStrong` line, an `sm`
  // gap and a `caption` line. `md` was enough while the row's body gap was a
  // nudge; at `sm` it is two points short, and the pinned rows would overlap.
  const rowHeight = theme.layout.rowMinHeight + theme.spacing.lg;

  const [order, setOrder] = useState<readonly CategoryRowView[]>(rows);
  const [draggingName, setDraggingName] = useState<string | null>(null);

  // The list re-seeds whenever the query returns — including after our own
  // reorder write, whose result is the order already on screen.
  useSeedOnChange(rows, setOrder);

  const orderRef = useRef(order);
  useEffect(() => {
    orderRef.current = order;
  }, [order]);

  const move = useCallback((name: string, toIndex: number) => {
    setOrder((current) => {
      const from = current.findIndex((row) => row.name === name);
      if (from === -1 || from === toIndex) return current;
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  const commit = useCallback(() => {
    setDraggingName(null);
    onReorder(orderRef.current.map((row) => row.name));
  }, [onReorder]);

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      scrollEnabled={draggingName === null}
      contentContainerStyle={[styles.content, { paddingBottom: fabTail }]}
    >
      <View style={[styles.canvas, { height: order.length * rowHeight }]}>
        {order.map((row, index) => (
          <DraggableCategoryRow
            key={`${row.kind}:${row.name}`}
            row={row}
            index={index}
            count={order.length}
            rowHeight={rowHeight}
            dragging={draggingName === row.name}
            onDragStart={() => setDraggingName(row.name)}
            onMove={(toIndex) => move(row.name, toIndex)}
            onDragEnd={commit}
            onPress={() => onSelect(row)}
          />
        ))}
      </View>
    </ScrollView>
  );
}
