import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { Badge, IconTile, ListRow } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import type { CategoryRowView } from "../types";
import { createStyles } from "./CategoryRow.styles";

type CategoryRowProps = {
  row: CategoryRowView;
  onPress: () => void;
  /** Drag affordance, supplied only while manual ordering is enabled. */
  handle?: ReactNode;
  /** Fixed height, used by the reorderable list to lay rows out absolutely. */
  height?: number;
};

/** One category: icon, name, usage caption — dimmed and badged when archived. */
export function CategoryRow({ row, onPress, handle, height }: CategoryRowProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <ListRow
      title={row.name}
      subtitle={row.usageLabel}
      left={<IconTile name={row.icon} size="sm" variant="surface" />}
      right={
        <View style={styles.trailing}>
          {row.isArchived ? <Badge label="Archived" /> : null}
          {handle}
        </View>
      }
      showChevron={!handle}
      onPress={onPress}
      style={StyleSheet.flatten([
        row.isArchived && styles.archived,
        height === undefined ? undefined : { height },
      ])}
    />
  );
}
