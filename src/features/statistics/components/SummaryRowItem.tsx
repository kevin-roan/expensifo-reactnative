import { View } from "react-native";

import { AmountText, AppText } from "@/components/ui";
import type { SummaryRow } from "@/models";
import { useThemedStyles } from "@/theme";
import { createStyles } from "./SummaryRowItem.styles";

type SummaryRowItemProps = {
  row: SummaryRow;
};

/** Label left, pre-formatted amount right, optional caption beneath it. */
export function SummaryRowItem({ row }: SummaryRowItemProps) {
  const styles = useThemedStyles(createStyles);
  const direction = row.direction === "transfer" ? "neutral" : row.direction;

  return (
    <View style={styles.row}>
      <AppText variant="body" color="textSecondary" numberOfLines={1}>
        {row.label}
      </AppText>
      <View style={styles.value}>
        <AmountText
          value={row.valueLabel}
          direction={direction ?? "neutral"}
          variant="amount"
          showArrow={Boolean(direction) && direction !== "neutral"}
        />
        {row.captionLabel ? (
          <AppText variant="caption" color="textTertiary">
            {row.captionLabel}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}
