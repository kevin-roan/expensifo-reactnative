import { AmountText, IconTile, ListRow } from "@/components/ui";
import type { Wallet } from "@/models";

type WalletListRowProps = {
  wallet: Wallet;
  onPress?: () => void;
};

/** One row of the wallets list. */
export function WalletListRow({ wallet, onPress }: WalletListRowProps) {
  return (
    <ListRow
      title={wallet.name}
      subtitle={wallet.currencyCode}
      left={<IconTile name={wallet.icon} size="sm" variant="surface" />}
      right={<AmountText value={wallet.balanceLabel} variant="amount" />}
      showChevron
      onPress={onPress}
    />
  );
}
