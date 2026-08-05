import { View } from "react-native";

import { StatTile } from "@/components/ui";
import type { SummaryRow } from "@/models";
import { useThemedStyles } from "@/theme";
import { createStyles } from "./CategorySummaryTiles.styles";

type CategorySummaryTilesProps = {
  rows: SummaryRow[];
};

/** Two-per-row stat tiles beneath the trend card. */
export function CategorySummaryTiles({ rows }: CategorySummaryTilesProps) {
  const styles = useThemedStyles(createStyles);

  const pairs: SummaryRow[][] = [];
  for (let index = 0; index < rows.length; index += 2) {
    pairs.push(rows.slice(index, index + 2));
  }

  return (
    <View style={styles.grid}>
      {pairs.map((pair) => (
        <View key={pair[0]?.id ?? "pair"} style={styles.row}>
          {pair.map((row) => (
            <StatTile
              key={row.id}
              label={row.label}
              value={row.valueLabel}
              direction={row.direction === "transfer" ? "neutral" : row.direction}
            />
          ))}
        </View>
      ))}
    </View>
  );
}
