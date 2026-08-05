import { View } from "react-native";
import { Check } from "phosphor-react-native";

import { BottomSheet, Divider, EmptyState, IconTile, ListRow } from "@/components/ui";
import type { Wallet } from "@/db/repositories/wallets";
import { formatCurrency } from "@/lib/format";
import { useFormatSettings } from "@/store/preferences";
import { useTheme } from "@/theme";

import { editorCopy } from "../copy";

type WalletPickerSheetProps = {
  visible: boolean;
  title: string;
  wallets: Wallet[];
  selectedId: number | null;
  /** Hidden from the list — a wallet cannot transfer to itself. */
  excludeId?: number | null;
  /** Offered on the destination picker, which may hold nothing. */
  allowNone?: boolean;
  onSelect: (walletId: number | null) => void;
  onClose: () => void;
};

/** Wallet chooser, used for both the source and the transfer destination. */
export function WalletPickerSheet({
  visible,
  title,
  wallets,
  selectedId,
  excludeId = null,
  allowNone = false,
  onSelect,
  onClose,
}: WalletPickerSheetProps) {
  const theme = useTheme();
  const settings = useFormatSettings();
  const options = wallets.filter((wallet) => wallet.id !== excludeId);

  const tick = (selected: boolean) =>
    selected ? (
      <Check size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
    ) : undefined;

  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      <View>
        {allowNone ? (
          <ListRow
            title={editorCopy.noDestination}
            right={tick(selectedId === null)}
            onPress={() => onSelect(null)}
          />
        ) : null}
        {options.map((wallet, index) => {
          const selected = wallet.id === selectedId;
          return (
            <View key={wallet.id}>
              {index > 0 || allowNone ? <Divider /> : null}
              <ListRow
                title={wallet.name}
                subtitle={formatCurrency(wallet.balance, wallet.currency, settings)}
                left={
                  <IconTile
                    name={wallet.icon}
                    size="sm"
                    variant={selected ? "inverse" : "surface"}
                  />
                }
                right={tick(selected)}
                onPress={() => onSelect(wallet.id)}
              />
            </View>
          );
        })}
        {options.length === 0 && !allowNone ? (
          <EmptyState icon="wallet" title={editorCopy.noWallets} />
        ) : null}
      </View>
    </BottomSheet>
  );
}
