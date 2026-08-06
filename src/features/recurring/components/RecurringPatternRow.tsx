import { Pressable, View } from "react-native";
import { Trash } from "phosphor-react-native";

import { AmountText, AppText, IconButton, IconTile } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import type { RecurringRowModel } from "../utils/patternGroups";
import { createStyles } from "./RecurringPatternRow.styles";

type RecurringPatternRowProps = {
  row: RecurringRowModel;
  onPress: () => void;
  onDelete: () => void;
};

/**
 * One recurring pattern: category icon, title, the anchor line, the amount and
 * a delete affordance.
 */
export function RecurringPatternRow({ row, onPress, onDelete }: RecurringPatternRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.row}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <IconTile name={row.icon} size="sm" variant="surface" />
        <View style={styles.body}>
          <AppText variant="bodyStrong" numberOfLines={1}>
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
      <IconButton onPress={onDelete} variant="plain" size="sm">
        <Trash size={theme.iconSize.sm} color={theme.colors.iconMuted} weight="bold" />
      </IconButton>
    </View>
  );
}
