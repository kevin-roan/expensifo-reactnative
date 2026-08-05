import { StyleSheet, View } from "react-native";

import { Chip } from "@/components/ui";
import { useTheme } from "@/theme";
import type { SelectOption } from "@/models";

type TopicChipRowProps = {
  topics: readonly SelectOption[];
  selectedKey: string;
};

/** Wrapped, single-select chip row. */
export function TopicChipRow({ topics, selectedKey }: TopicChipRowProps) {
  const theme = useTheme();

  return (
    <View style={[styles.row, { gap: theme.spacing.sm }]}>
      {topics.map((topic) => (
        <Chip
          key={topic.key}
          label={topic.label}
          selected={topic.key === selectedKey}
          size="sm"
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap" },
});
