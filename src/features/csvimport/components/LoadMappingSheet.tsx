import { Fragment } from "react";
import { ScrollView, View } from "react-native";
import { Trash } from "phosphor-react-native";

import { AppText, BottomSheet, Divider, IconButton, ListRow } from "@/components/ui";
import type { SavedCsvMapping } from "@/db/repositories/csvImport";
import { CSV_FIELD_LABELS, CSV_TARGET_FIELDS, type CsvMapping } from "@/lib/csv/mapping";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./SheetList.styles";

/** "Amount → Value · Date/Time → Booked" — what the preset would apply. */
function describe(mapping: CsvMapping): string {
  const parts = CSV_TARGET_FIELDS.filter((field) => mapping[field] !== null).map(
    (field) => `${CSV_FIELD_LABELS[field]} → ${mapping[field]}`,
  );
  return parts.length === 0 ? "Nothing mapped" : parts.join(" · ");
}

type LoadMappingSheetProps = {
  visible: boolean;
  saved: readonly SavedCsvMapping[];
  loading: boolean;
  onApply: (mapping: CsvMapping) => void;
  onDelete: (name: string) => void;
  onClose: () => void;
};

/** Applies or deletes a mapping saved under a name. */
export function LoadMappingSheet({
  visible,
  saved,
  loading,
  onApply,
  onDelete,
  onClose,
}: LoadMappingSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    // Owns its own ScrollView; see ColumnPickerSheet.
    <BottomSheet
      scrollable={false}
      visible={visible}
      onClose={onClose}
      title="Saved mappings"
    >
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {saved.length === 0 ? (
          <View style={styles.empty}>
            <AppText variant="caption" color="textSecondary">
              {loading ? "Loading saved mappings…" : "No mappings saved yet."}
            </AppText>
          </View>
        ) : null}
        {saved.map((entry, index) => (
          <Fragment key={entry.name}>
            {index > 0 ? <Divider /> : null}
            <ListRow
              title={entry.name}
              subtitle={describe(entry.mapping)}
              right={
                <IconButton
                  variant="surface"
                  size="sm"
                  onPress={() => onDelete(entry.name)}
                >
                  <Trash
                    size={theme.iconSize.sm}
                    color={theme.colors.icon}
                    weight="regular"
                  />
                </IconButton>
              }
              onPress={() => onApply(entry.mapping)}
            />
          </Fragment>
        ))}
      </ScrollView>
    </BottomSheet>
  );
}
