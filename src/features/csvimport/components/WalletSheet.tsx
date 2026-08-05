import { View } from "react-native";
import { Check } from "phosphor-react-native";

import { BottomSheet, Divider, IconTile, ListRow } from "@/components/ui";
import type { Wallet } from "@/models";
import { csvImportCopy } from "@/placeholders/csv";
import { wallets } from "@/placeholders/wallets";
import { useTheme } from "@/theme";

type WalletRowProps = {
  wallet: Wallet;
  selected: boolean;
  onPress: () => void;
};

function WalletRow({ wallet, selected, onPress }: WalletRowProps) {
  const theme = useTheme();


  return (
    <ListRow
      title={wallet.name}
      subtitle={wallet.maskedNumber ?? wallet.balanceLabel}
      left={
        <IconTile name={wallet.icon} size="sm" variant={selected ? "inverse" : "surface"} />
      }
      right={
        selected ? (
          <Check size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
        ) : undefined
      }
      onPress={onPress}
    />
  );
}

type WalletSheetProps = {
  visible: boolean;
  selectedId: string;
  onClose: () => void;
};

/** Destination wallet chooser for the import. */
export function WalletSheet({ visible, selectedId, onClose }: WalletSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title={csvImportCopy.walletSheetTitle}>
      <View>
        {wallets.map((wallet, index) => (
          <View key={wallet.id}>
            {index > 0 ? <Divider /> : null}
            <WalletRow
              wallet={wallet}
              selected={wallet.id === selectedId}
              onPress={onClose}
            />
          </View>
        ))}
      </View>
    </BottomSheet>
  );
}
