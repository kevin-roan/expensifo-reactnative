import { useMemo } from "react";
import { Pressable, View } from "react-native";

import { IconTile, iconRegistry, type IconName } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./IconPickerGrid.styles";

type IconPickerGridProps = {
  selected: IconName;
  onSelect: (name: IconName) => void;
};

/**
 * Six-column grid over the whole icon registry. This replaces the reference
 * app's icon AND colour picker — the design system is monochrome, so a
 * category's identity comes from its glyph alone.
 */
export function IconPickerGrid({ selected, onSelect }: IconPickerGridProps) {
  const styles = useThemedStyles(createStyles);
  const options = useMemo(() => Object.keys(iconRegistry) as IconName[], []);

  return (
    <View style={styles.grid}>
      {options.map((name) => (
        <Pressable key={name} style={styles.cell} onPress={() => onSelect(name)}>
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
