import { Pressable, View } from "react-native";
import { ArrowsLeftRight } from "phosphor-react-native";

import { AmountText, AppText, IconTile } from "@/components/ui";
import type { Transaction } from "@/models";
import { useTheme, useThemedStyles } from "@/theme";
import { createStyles } from "./RecordListItem.styles";

type RecordListItemProps = {
  transaction: Transaction;
  onPress?: () => void;
};

/** One record row: category icon, title, wallet and the pre-formatted amount. */
export function RecordListItem({ transaction, onPress }: RecordListItemProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const isTransfer = transaction.direction === "transfer";
  const amountDirection =
    transaction.direction === "income"
      ? "income"
      : transaction.direction === "expense"
        ? "expense"
        : "neutral";

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: theme.opacity.pressed }]}
    >
      <IconTile name={isTransfer ? "transfer" : transaction.icon} size="md" />

      <View style={styles.body}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {transaction.title}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {`${transaction.categoryName} · ${transaction.walletName}`}
        </AppText>
      </View>

      <View style={styles.trailing}>
        <View style={styles.amount}>
          {isTransfer ? (
            <ArrowsLeftRight
              size={theme.iconSize.xs}
              color={theme.colors.iconMuted}
              weight="bold"
            />
          ) : null}
          <AmountText
            value={transaction.amountLabel}
            direction={amountDirection}
            showArrow={!isTransfer}
            variant="amount"
          />
        </View>
        <AppText variant="caption" color="textTertiary">
          {transaction.timeLabel}
        </AppText>
      </View>
    </Pressable>
  );
}
