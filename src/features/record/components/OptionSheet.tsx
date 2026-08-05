import { View } from "react-native";
import { Check } from "phosphor-react-native";

import { BottomSheet, Divider, ListRow } from "@/components/ui";
import type { SelectOption } from "@/models";
import { useTheme } from "@/theme";

type OptionSheetProps = {
  visible: boolean;
  title: string;
  options: SelectOption[];
  selectedKey: string;
  onClose: () => void;
};

/** Single-select list sheet used for date and recurrence pickers. */
export function OptionSheet({
  visible,
  title,
  options,
  selectedKey,
  onClose,
}: OptionSheetProps) {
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
              onPress={onClose}
              right={
                option.key === selectedKey ? (
                  <Check
                    size={theme.iconSize.sm}
                    color={theme.colors.icon}
                    weight="bold"
                  />
                ) : undefined
              }
            />
          </View>
        ))}
      </View>
    </BottomSheet>
  );
}
