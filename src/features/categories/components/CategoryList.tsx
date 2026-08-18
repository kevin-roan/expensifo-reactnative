import { Fragment } from "react";
import { ScrollView } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { Divider } from "@/components/ui";
import { useFabTail } from "@/hooks/useFabTail";
import { motion, useThemedStyles } from "@/theme";

import type { CategoryRowView } from "../types";
import { CategoryRow } from "./CategoryRow";
import { createStyles } from "./CategoryList.styles";

type CategoryListProps = {
  rows: readonly CategoryRowView[];
  onSelect: (row: CategoryRowView) => void;
};

/** The plain, non-draggable list used by every ordering except "Original". */
export function CategoryList({ rows, onSelect }: CategoryListProps) {
  const styles = useThemedStyles(createStyles);
  // The floating add button hangs over this tab, so the tail clears it too.
  const fabTail = useFabTail();

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: fabTail }]}>
      {rows.map((row, index) => (
        <Fragment key={`${row.kind}:${row.name}`}>
          {index > 0 ? <Divider /> : null}
          <Animated.View
            entering={FadeInDown.duration(motion.durations.base)
              .delay(motion.staggerDelay(index))
              .easing(motion.easings.out)}
          >
            <CategoryRow row={row} onPress={() => onSelect(row)} />
          </Animated.View>
        </Fragment>
      ))}
    </ScrollView>
  );
}
