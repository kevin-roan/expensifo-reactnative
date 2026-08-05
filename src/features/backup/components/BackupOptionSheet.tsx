import { View } from "react-native";
import { Check } from "phosphor-react-native";

import { BottomSheet, Divider, ListRow } from "@/components/ui";
import { useTheme } from "@/theme";
import type { SelectOption } from "@/models";

type BackupOptionSheetProps = {
  visible: boolean;
  title: string;
  options: SelectOption[];
  selectedKey: string;
  onClose: () => void;
};

/** Single-choice sheet reused for the frequency and retention rows. */
export function BackupOptionSheet({
  visible,
  title,
  options,
  selectedKey,
  onClose,
}: BackupOptionSheetProps) {
  const theme = useTheme();

  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      <View>
        {options.map((option, index) => {
          const isSelected = option.key === selectedKey;


          return (
            <View key={option.key}>
              {index > 0 ? <Divider /> : null}
              <ListRow
                title={option.label}
                subtitle={option.description}
                right={
                  isSelected ? (
                    <Check size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
                  ) : undefined
                }
                onPress={onClose}
              />
            </View>
          );
        })}
      </View>
    </BottomSheet>
  );
}
