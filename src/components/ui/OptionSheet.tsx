import { View, type StyleProp, type TextStyle } from "react-native";
import { Check } from "phosphor-react-native";

import { useTheme } from "@/theme";
import { BottomSheet } from "./BottomSheet";
import { ColorSwatch } from "./ColorSwatch";
import { Divider } from "./Divider";
import { ListRow } from "./ListRow";

export type OptionSheetItem<T> = {
  value: T;
  label: string;
  description?: string;
  /** Leading swatch, when the choice IS a colour — the theme picker's rows. */
  swatch?: string;
  /**
   * Face for this row's label, when the choice IS a typeface — the font
   * pickers render every option in the family it names.
   */
  titleStyle?: StyleProp<TextStyle>;
  /** Face for this row's description, for the same reason. */
  subtitleStyle?: StyleProp<TextStyle>;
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

  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      <View>
        {options.map((option, index) => (
          <View key={String(option.value)}>
            {index > 0 ? <Divider /> : null}
            <ListRow
              title={option.label}
              subtitle={option.description}
              titleStyle={option.titleStyle}
              subtitleStyle={option.subtitleStyle}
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
      </View>
    </BottomSheet>
  );
}
