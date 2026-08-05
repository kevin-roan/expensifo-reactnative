import { Pressable, View } from "react-native";
import { Check } from "phosphor-react-native";

import { AppText, BottomSheet, Divider } from "@/components/ui";
import type { SelectOption } from "@/models";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./OptionSheet.styles";

type OptionRowProps = {
  option: SelectOption;
  selected: boolean;
  onPress: () => void;
};

function OptionRow({ option, selected, onPress }: OptionRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);


  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.option, pressed && { opacity: theme.opacity.pressed }]}
    >
      <View style={styles.body}>
        <AppText variant={selected ? "bodyStrong" : "body"}>{option.label}</AppText>
        {option.description ? (
          <AppText variant="caption" color="textSecondary">
            {option.description}
          </AppText>
        ) : null}
      </View>
      {selected ? (
        <Check size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
      ) : null}
    </Pressable>
  );
}

type OptionSheetProps = {
  visible: boolean;
  title: string;
  options: SelectOption[];
  selectedKey: string;
  onClose: () => void;
};

/** Generic single-select sheet used by the delimiter and field pickers. */
export function OptionSheet({
  visible,
  title,
  options,
  selectedKey,
  onClose,
}: OptionSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      <View>
        {options.map((option, index) => (
          <View key={option.key}>
            {index > 0 ? <Divider /> : null}
            <OptionRow
              option={option}
              selected={option.key === selectedKey}
              onPress={onClose}
            />
          </View>
        ))}
      </View>
    </BottomSheet>
  );
}
