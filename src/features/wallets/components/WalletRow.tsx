import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { AmountText, AppText } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import type { WalletListItem } from "../types";
import { createStyles } from "./WalletRow.styles";
import { WalletIcon } from "./WalletIcon";

type WalletRowProps = {
  wallet: WalletListItem;
  onPress?: () => void;
  /** Long-press opens the "predefined for new records" sheet. */
  onLongPress?: () => void;
  /**
   * Drag affordance. It takes the glyph's slot rather than sitting beside it,
   * so the leading column keeps its width and neither the name nor the balance
   * moves when reorder mode turns on.
   */
  handle?: ReactNode;
};

/** The wallets-tab row. Fixed height, so the reorder list can position it. */
export function WalletRow({ wallet, onPress, onLongPress, handle }: WalletRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {handle ?? <WalletIcon icon={wallet.icon} iconEmoji={wallet.iconEmoji} />}
      <View style={styles.body}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {wallet.name}
        </AppText>
        {wallet.isPredefined ? (
          <AppText variant="caption" color="textSecondary">
            Predefined
          </AppText>
        ) : null}
      </View>
      <View style={styles.amount}>
        <AmountText value={wallet.balanceLabel} variant="amount" tint={theme.colors.text} />
      </View>
    </Pressable>
  );
}
