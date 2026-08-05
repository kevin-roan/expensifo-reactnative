import { View } from "react-native";
import { Check } from "phosphor-react-native";

import { BottomSheet, Divider, ListRow } from "@/components/ui";
import { useTheme } from "@/theme";
import type { SelectOption } from "@/models";

type OptionPickerSheetProps = {
  visible: boolean;
  title: string;
  options: SelectOption[];
  selectedKey: string;
  onClose: () => void;
};

/** Reusable single-choice sheet — checks the selected option, no logic. */
export function OptionPickerSheet({
  visible,
  title,
  options,
  selectedKey,
  onClose,
}: OptionPickerSheetProps) {
  const theme = useTheme();

  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      <View>
        {options.map((option, index) => (
          <View key={option.key}>
            {index > 0 ? <Divider /> : null}
            <ListRow
              title={option.label}
              subtitle={option.description}
              right={
                option.key === selectedKey ? (
                  <Check size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
                ) : undefined
              }
              onPress={onClose}
            />
          </View>
        ))}
      </View>
    </BottomSheet>
  );
}
