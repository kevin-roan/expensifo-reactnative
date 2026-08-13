import { ScrollView, View } from "react-native";
import { Check } from "phosphor-react-native";

import { useTheme, useThemedStyles } from "@/theme";
import { BottomSheet } from "./BottomSheet";
import { ColorSwatch } from "./ColorSwatch";
import { Divider } from "./Divider";
import { ListRow } from "./ListRow";
import { createStyles } from "./OptionSheet.styles";

export type OptionSheetItem<T> = {
  value: T;
  label: string;
  description?: string;
  /** Leading swatch, when the choice IS a colour — the theme picker's rows. */
  swatch?: string;
};

type OptionSheetProps<T> = {
  visible: boolean;
  title?: string;
  options: readonly OptionSheetItem<T>[];
  selected: T;
  onSelect: (value: T) => void;
  onClose: () => void;
};

/**
 * The single-choice sheet: every "pick one of these" surface in the app —
 * retention, preferences, formats — renders through this, checking the
 * currently selected row.
 */
export function OptionSheet<T extends string | number | boolean>({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
}: OptionSheetProps<T>) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {options.map((option, index) => (
          <View key={String(option.value)}>
            {index > 0 ? <Divider /> : null}
            <ListRow
              title={option.label}
              subtitle={option.description}
              left={option.swatch ? <ColorSwatch color={option.swatch} size="sm" /> : undefined}
              onPress={() => onSelect(option.value)}
              right={
                option.value === selected ? (
                  <Check size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
                ) : undefined
              }
            />
          </View>
        ))}
      </ScrollView>
    </BottomSheet>
  );
}
