import { View } from "react-native";
import { Check } from "phosphor-react-native";

import { AppText, BottomSheet, Divider } from "@/components/ui";
import { categorySortOptions } from "@/placeholders";
import { categoriesScreenCopy } from "@/placeholders/categoriesExtra";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./SortSheet.styles";

type SortSheetProps = {
  visible: boolean;
  selectedKey: string;
  onClose: () => void;
};

/** "Order by" modal of the categories tab. */
export function SortSheet({ visible, selectedKey, onClose }: SortSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={categoriesScreenCopy.sortSheetTitle}
    >
      <View>
        {categorySortOptions.map((option, index) => (
          <View key={option.key}>
            {index > 0 ? <Divider /> : null}
            <View style={styles.option}>
              <AppText variant={option.key === selectedKey ? "bodyStrong" : "body"}>
                {option.label}
              </AppText>
              {option.key === selectedKey ? (
                <Check size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
              ) : null}
            </View>
          </View>
        ))}
      </View>
    </BottomSheet>
  );
}
