import { ScrollView, View } from "react-native";

import { AppText, Divider } from "@/components/ui";
import type { CsvPreviewRow } from "@/models";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./PreviewTable.styles";

/** Columns wider than the rest — the free-text description column. */
const WIDE_COLUMN_INDEX = 1;

type PreviewCellProps = {
  value: string;
  index: number;
  header?: boolean;
};

function PreviewCell({ value, index, header = false }: PreviewCellProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={[styles.cell, index === WIDE_COLUMN_INDEX && styles.cellWide]}>
      <AppText
        variant={header ? "overline" : "label"}
        color={header ? "textTertiary" : "text"}
        numberOfLines={1}
      >
        {value}
      </AppText>
    </View>
  );
}

type PreviewTableProps = {
  header: string[];
  rows: CsvPreviewRow[];
};

/** Horizontally scrollable read-only table of the parsed rows. */
export function PreviewTable({ header, rows }: PreviewTableProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.frame}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          <View style={styles.headerRow}>
            {header.map((label, index) => (
              <PreviewCell key={label} value={label} index={index} header />
            ))}
          </View>
          {rows.map((row) => (
            <View key={row.id}>
              <Divider />
              <View style={styles.bodyRow}>
                {row.cells.map((cell, index) => (
                  <PreviewCell key={`${row.id}-${index}`} value={cell} index={index} />
                ))}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
