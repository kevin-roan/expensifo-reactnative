import { Fragment } from "react";
import { Pressable, View } from "react-native";
import { CaretDown, Check } from "phosphor-react-native";

import { AppText, BottomSheet, Divider } from "@/components/ui";
import type { PeriodOption } from "@/models";
import { useTheme, useThemedStyles } from "@/theme";
import { createStyles } from "./GroupByDropdown.styles";
import { createStyles as createRowStyles } from "./OptionSheetRow.styles";

type GroupByDropdownProps = {
  title: string;
  sheetTitle: string;
  label: string;
  options: PeriodOption[];
  selectedKey: string;
  sheetVisible: boolean;
  onOpen: () => void;
  onClose: () => void;
};

/** Section heading with a pill that opens the group-by sheet. */
export function GroupByDropdown({
  title,
  sheetTitle,
  label,
  options,
  selectedKey,
  sheetVisible,
  onOpen,
  onClose,
}: GroupByDropdownProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const rowStyles = useThemedStyles(createRowStyles);

  return (
    <View style={styles.row}>
      <AppText variant="overline" color="textTertiary">
        {title}
      </AppText>

      <Pressable
        onPress={onOpen}
        hitSlop={theme.layout.hitSlop}
        style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
      >
        <AppText variant="labelStrong">{label}</AppText>
        <CaretDown size={theme.iconSize.xs} color={theme.colors.icon} weight="bold" />
      </Pressable>

      <BottomSheet visible={sheetVisible} onClose={onClose} title={sheetTitle}>
        <View style={styles.sheetList}>
          {options.map((option, index) => (
            <Fragment key={option.key}>
              {index > 0 ? <Divider /> : null}
              <Pressable
                onPress={onClose}
                style={({ pressed }) => [rowStyles.row, pressed && rowStyles.pressed]}
              >
                <AppText
                  variant={option.key === selectedKey ? "bodyStrong" : "body"}
                  color={option.key === selectedKey ? "text" : "textSecondary"}
                >
                  {option.label}
                </AppText>
                {option.key === selectedKey ? (
                  <Check size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
                ) : null}
              </Pressable>
            </Fragment>
          ))}
        </View>
      </BottomSheet>
    </View>
  );
}
