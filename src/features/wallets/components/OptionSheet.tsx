import { View } from "react-native";
import { Check } from "phosphor-react-native";

import { BottomSheet, ListRow } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./OptionSheet.styles";

type SheetOption = { key: string; label: string };

type OptionSheetProps = {
  visible: boolean;
  title: string;
  options: SheetOption[];
  selectedKey: string;
  onClose: () => void;
};

/** Single-choice bottom sheet — wallet kind, sort order. */
export function OptionSheet({
  visible,
  title,
  options,
  selectedKey,
  onClose,
}: OptionSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      <View style={styles.list}>
        {options.map((option) => (
          <ListRow
            key={option.key}
            title={option.label}
            onPress={onClose}
            right={
              option.key === selectedKey ? (
                <Check size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
              ) : undefined
            }
          />
        ))}
      </View>
    </BottomSheet>
  );
}
