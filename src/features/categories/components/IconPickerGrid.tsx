import { View } from "react-native";

import { IconTile, type IconName } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./IconPickerGrid.styles";

type IconPickerGridProps = {
  options: readonly IconName[];
  selected: IconName;
};

/**
 * Six-column icon grid. This replaces the reference app's colour picker —
 * the Expensifo design system is monochrome, so identity comes from the glyph.
 */
export function IconPickerGrid({ options, selected }: IconPickerGridProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.grid}>
      {options.map((name) => (
        <View key={name} style={styles.cell}>
          <IconTile name={name} size="sm" variant={name === selected ? "inverse" : "outline"} />
        </View>
      ))}
    </View>
  );
}
