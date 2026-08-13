import { useMemo } from "react";
import { Pressable, View } from "react-native";

import { IconTile, iconRegistry, type IconName } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { useIconGridMetrics } from "@/hooks/useIconGridMetrics";
import { createStyles } from "./IconPickerGrid.styles";

type IconPickerGridProps = {
  selected: IconName;
  onSelect: (name: IconName) => void;
};

/** Columns in the picker; denser than the category grid because it has no labels. */
const COLUMNS = 6;

/**
 * Grid over the whole icon registry. This replaces the reference app's icon AND
 * colour picker: a category carries no colour of its own here — the theme skin
 * owns every colour in the app — so its identity comes from its glyph alone.
 *
 * Cell metrics come from the shared grid hook, so the picker and the category
 * grid keep the same gap and the same fixed cell box.
 */
export function IconPickerGrid({ selected, onSelect }: IconPickerGridProps) {
  const styles = useThemedStyles(createStyles);
  const metrics = useIconGridMetrics(COLUMNS);
  const options = useMemo(() => Object.keys(iconRegistry) as IconName[], []);

  return (
    <View style={[styles.grid, { gap: metrics.gap }]}>
      {options.map((name) => (
        <Pressable
          key={name}
          style={[
            styles.cell,
            { width: metrics.cellWidth, height: metrics.cellHeight },
          ]}
          onPress={() => onSelect(name)}
        >
          <IconTile
            name={name}
            size="sm"
            variant={name === selected ? "inverse" : "outline"}
          />
        </Pressable>
      ))}
    </View>
  );
}
