import { Fragment } from "react";
import { ScrollView, View } from "react-native";

import { AppText, Divider } from "@/components/ui";
import type { CsvRow } from "@/lib/csv/parse";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./PreviewTable.styles";

type PreviewCellProps = {
  value: string;
  header?: boolean;
};

function PreviewCell({ value, header = false }: PreviewCellProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.cell}>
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

/** Horizontally scrollable read-only table of the parsed rows. */
export function PreviewTable({ headers, rows }: PreviewTableProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.frame}>
      <ScrollView horizontal showsHorizontalScrollIndicator>
        <View>
          <View style={styles.headerRow}>
            {headers.map((label) => (
              <PreviewCell key={label} value={label} header />
            ))}
          </View>
          {rows.map((row, index) => (
            <Fragment key={index}>
              <Divider />
              <View style={styles.bodyRow}>
                {headers.map((header) => (
                  <PreviewCell key={header} value={row[header] ?? ""} />
                ))}
              </View>
            </Fragment>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
