import { View } from "react-native";
import { Check } from "phosphor-react-native";

import { AmountText, ListRow } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import type { WalletListItem } from "../types";
import { createStyles } from "./WalletSelectRow.styles";
import { WalletIcon } from "./WalletIcon";

type WalletSelectRowProps = {
  wallet: WalletListItem;
  selected: boolean;
  /** Multi-select adds a tick ahead of the balance; single-select does not. */
  multiSelect: boolean;
  onPress: () => void;
};

/**
 * A wallet as the picker lists it. Both modes render the same columns — glyph,
 * name over its state, then the mono balance — so switching between them never
 * moves a row, and the balances stack in one tabular column.
 */
export function WalletSelectRow({
  wallet,
  selected,
  multiSelect,
  onPress,
}: WalletSelectRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <ListRow
      title={wallet.name}
      subtitle={wallet.isPredefined ? "Predefined" : undefined}
      left={<WalletIcon icon={wallet.icon} iconEmoji={wallet.iconEmoji} />}
      right={
        <View style={styles.trailing}>
          {multiSelect && selected ? (
            <Check size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
          ) : null}
          <AmountText
            value={wallet.balanceLabel}
            variant="amountSmall"
            tint={theme.colors.textSecondary}
          />
        </View>
      }
      onPress={onPress}
    />
  );
}
