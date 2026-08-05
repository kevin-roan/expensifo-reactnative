import { Check } from "phosphor-react-native";

import { IconTile, ListRow } from "@/components/ui";
import type { Wallet } from "@/models";
import { useTheme } from "@/theme";

type WalletSelectRowProps = {
  wallet: Wallet;
  selected: boolean;
  onPress?: () => void;
};

/** Wallet row for the picker screen — check glyph marks the current choice. */
export function WalletSelectRow({ wallet, selected, onPress }: WalletSelectRowProps) {
  const theme = useTheme();

  return (
    <ListRow
      title={wallet.name}
      subtitle={wallet.balanceLabel}
      left={<IconTile name={wallet.icon} size="sm" variant="surface" />}
      right={
        selected ? (
          <Check size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
        ) : undefined
      }
      onPress={onPress}
    />
  );
}
