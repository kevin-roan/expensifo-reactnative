import { ScrollView, View } from "react-native";

import { AppText, Chip } from "@/components/ui";
import { useThemedStyles } from "@/theme";
import { createStyles } from "./FilterChipRow.styles";

export type FilterChipOption = { key: string; label: string };

type FilterChipRowProps = {
  title: string;
  options: FilterChipOption[];
  selectedKeys: string[];
  /** Chips wrap in a grid instead of scrolling horizontally. */
  wrap?: boolean;
};

/** One labelled row of filter chips. Selection is hardcoded. */
export function FilterChipRow({
  title,
  options,
  selectedKeys,
  wrap = false,
}: FilterChipRowProps) {
  const styles = useThemedStyles(createStyles);

  const chips = options.map((option) => (
    <Chip
      key={option.key}
      label={option.label}
      size="sm"
      selected={selectedKeys.includes(option.key)}
    />
  ));

  return (
    <View style={styles.section}>
      <AppText variant="overline" color="textTertiary">
        {title}
      </AppText>
      {wrap ? (
        <View style={styles.wrapRow}>{chips}</View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollRow}
        >
          {chips}
        </ScrollView>
      )}
    </View>
  );
}
