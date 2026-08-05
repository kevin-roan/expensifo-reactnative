import { View } from "react-native";

import { AppText, Chip } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./FilterChipRow.styles";

export type FilterChipOption = { key: string; label: string };

type FilterChipRowProps = {
  title: string;
  options: FilterChipOption[];
  selectedKeys: string[];
  onToggle: (key: string) => void;
};

/** One labelled block of filter chips, wrapping into as many rows as it needs. */
export function FilterChipRow({
  title,
  options,
  selectedKeys,
  onToggle,
}: FilterChipRowProps) {
  const styles = useThemedStyles(createStyles);

  if (options.length === 0) return null;

  return (
    <View style={styles.section}>
      <AppText variant="overline" color="textTertiary">
        {title}
      </AppText>
      <View style={styles.wrapRow}>
        {options.map((option) => (
          <Chip
            key={option.key}
            label={option.label}
            size="sm"
            selected={selectedKeys.includes(option.key)}
            onPress={() => onToggle(option.key)}
          />
        ))}
      </View>
    </View>
  );
}
