import { Fragment } from "react";
import { ScrollView, View } from "react-native";

import { AppText, Divider } from "@/components/ui";
import type { CsvRow } from "@/lib/csv/parse";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./PreviewTable.styles";

type PreviewCellProps = {
  value: string;
  header?: boolean;
  /** The frame draws the right edge of the final column. */
  last?: boolean;
};

function PreviewCell({ value, header = false, last = false }: PreviewCellProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={[styles.cell, last && styles.lastCell]}>
      <AppText
        variant={header ? "overline" : "label"}
        color={header ? "textTertiary" : "text"}
        numberOfLines={1}
      >
        {value === "" ? "—" : value}
      </AppText>
    </View>
  );
}

type PreviewTableProps = {
  headers: readonly string[];
  /** Already sliced by the caller — this renders every row it is given. */
  rows: readonly CsvRow[];
};

/**
 * Read-only table of the parsed rows. Header and body share one column
 * geometry, and a file with more columns than fit scrolls sideways rather
 * than compressing its cells.
 */
export function PreviewTable({ headers, rows }: PreviewTableProps) {
  const styles = useThemedStyles(createStyles);
  const lastIndex = headers.length - 1;

  return (
    <View style={styles.frame}>
      <ScrollView horizontal showsHorizontalScrollIndicator>
        <View>
          <View style={styles.headerRow}>
            {headers.map((label, index) => (
              <PreviewCell key={label} value={label} header last={index === lastIndex} />
            ))}
          </View>
          {rows.map((row, index) => (
            <Fragment key={index}>
              <Divider />
              <View style={styles.bodyRow}>
                {headers.map((header, column) => (
                  <PreviewCell
                    key={header}
                    value={row[header] ?? ""}
                    last={column === lastIndex}
                  />
                ))}
              </View>
            </Fragment>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
