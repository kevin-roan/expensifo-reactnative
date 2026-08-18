import { Fragment } from "react";
import { ScrollView, View } from "react-native";
import { Check } from "phosphor-react-native";

import { AppText, BottomSheet, Divider, ListRow } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./SheetList.styles";

type ColumnPickerSheetProps = {
  visible: boolean;
  /** The record field being mapped, e.g. "Amount". */
  fieldLabel: string;
  headers: readonly string[];
  selected: string | null;
  /** The first row of the file, so a column can be judged by its content. */
  sampleOf: (header: string) => string;
  onSelect: (column: string | null) => void;
  onClose: () => void;
};

/** Chooses which CSV column feeds one record field. */
export function ColumnPickerSheet({
  visible,
  fieldLabel,
  headers,
  selected,
  sampleOf,
  onSelect,
  onClose,
}: ColumnPickerSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const tick = <Check size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />;

  return (
    // This sheet owns its own ScrollView, so it opts out of the one the
    // capped BottomSheet would otherwise wrap it in.
    <BottomSheet
      scrollable={false}
      visible={visible}
      onClose={onClose}
      title={`Column for ${fieldLabel}`}
    >
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        <ListRow
          title="None"
          subtitle="Leave this field unmapped"
          right={selected === null ? tick : undefined}
          onPress={() => onSelect(null)}
        />
        {headers.map((header) => (
          <Fragment key={header}>
            <Divider />
            <ListRow
              title={header}
              subtitle={sampleOf(header)}
              right={selected === header ? tick : undefined}
              onPress={() => onSelect(header)}
            />
          </Fragment>
        ))}
        {headers.length === 0 ? (
          <View style={styles.empty}>
            <AppText variant="caption" color="textSecondary">
              The parsed file has no columns.
            </AppText>
          </View>
        ) : null}
      </ScrollView>
    </BottomSheet>
  );
}
