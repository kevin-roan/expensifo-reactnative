import { Check } from "phosphor-react-native";

import { AppText, ListRow } from "@/components/ui";
import { useTheme } from "@/theme";

import type { WalletListItem } from "../types";
import { WalletIcon } from "./WalletIcon";

type WalletSelectRowProps = {
  wallet: WalletListItem;
  selected: boolean;
  /** Multi-select shows the balance as the subtitle, single the pinned state. */
  multiSelect: boolean;
  onPress: () => void;
};

/** A wallet as the picker lists it. */
export function WalletSelectRow({
  wallet,
  selected,
  multiSelect,
  onPress,
}: WalletSelectRowProps) {
  const theme = useTheme();

  return (
    <ListRow
      title={wallet.name}
      subtitle={
        multiSelect
          ? wallet.balanceLabel
          : wallet.isPredefined
            ? "Predefined"
            : undefined
      }
      left={<WalletIcon icon={wallet.icon} iconEmoji={wallet.iconEmoji} />}
      right={
        multiSelect ? (
          selected ? (
            <Check size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
          ) : undefined
        ) : (
          <AppText variant="label" color="textSecondary">
            {wallet.balanceLabel}
          </AppText>
        )
      }
      onPress={onPress}
    />
  );
}
