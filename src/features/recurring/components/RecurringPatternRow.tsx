import { Pressable, View } from "react-native";

import { AmountText, AppText, IconTile } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import type { RecurringRowModel } from "../utils/patternGroups";
import { createStyles } from "./RecurringPatternRow.styles";

type RecurringPatternRowProps = {
  row: RecurringRowModel;
  onPress: () => void;
};

/**
 * One recurring pattern: category icon, title, the anchor line and the amount.
 * Tapping opens the pattern in the record editor — as in the reference, the
 * list itself carries no other affordance.
 */
export function RecurringPatternRow({ row, onPress }: RecurringPatternRowProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <IconTile name={row.icon} size="sm" variant="surface" />
      <View style={styles.body}>
        <AppText variant="bodyStrong" numberOfLines={2}>
          {row.title}
        </AppText>
        {row.subtitle ? (
          <AppText variant="caption" color="textSecondary" numberOfLines={1}>
            {row.subtitle}
          </AppText>
        ) : null}
      </View>
      <View style={styles.amount}>
        <AmountText value={row.amountLabel} direction={row.direction} variant="amount" />
      </View>
    </Pressable>
  );
}
