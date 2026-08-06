import { Pressable, View } from "react-native";
import { CaretRight } from "phosphor-react-native";

import { AmountText, AppText, IconTile, ProgressBar } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import type { BreakdownRow } from "../types";
import { createStyles } from "./BreakdownRowItem.styles";

type BreakdownRowItemProps = {
  row: BreakdownRow;
  onPress: (row: BreakdownRow) => void;
};

/** Icon, label, converted amount, percentage and a share bar. Taps drill down. */
export function BreakdownRowItem({ row, onPress }: BreakdownRowItemProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress(row)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <IconTile name={row.icon} size="sm" shape="squircle" />

      <View style={styles.body}>
        <View style={styles.labelRow}>
          <AppText variant="bodyStrong" numberOfLines={1} style={styles.label}>
            {row.label}
          </AppText>

          <View style={styles.figures}>
            <AmountText value={row.amountLabel} variant="amountSmall" />
            <AppText variant="amountSmall" color="textTertiary" style={styles.percent}>
              {row.percentLabel}
            </AppText>
          </View>
        </View>

        <ProgressBar progress={row.share} height={theme.spacing.xs} />
      </View>

      <CaretRight size={theme.iconSize.sm} color={theme.colors.iconMuted} weight="bold" />
    </Pressable>
  );
}
