import { View } from "react-native";
import { Check } from "phosphor-react-native";

import { BottomSheet, Divider, IconTile, ListRow } from "@/components/ui";
import { recordDraft, recordEditorCopy } from "@/placeholders/record";
import { wallets } from "@/placeholders/wallets";
import { useTheme } from "@/theme";

type WalletPickerSheetProps = {
  visible: boolean;
  onClose: () => void;
};

/** Wallet chooser sheet. */
export function WalletPickerSheet({ visible, onClose }: WalletPickerSheetProps) {
  const theme = useTheme();

  return (
    <BottomSheet visible={visible} onClose={onClose} title={recordEditorCopy.walletSheetTitle}>
      <View>
        {wallets.map((wallet, index) => {
          const selected = wallet.id === recordDraft.selectedWalletId;

          return (
            <View key={wallet.id}>
              {index > 0 ? <Divider /> : null}
              <ListRow
                title={wallet.name}
                subtitle={wallet.maskedNumber ?? wallet.balanceLabel}
                left={
                  <IconTile
                    name={wallet.icon}
                    size="sm"
                    variant={selected ? "inverse" : "surface"}
                  />
                }
                right={
                  selected ? (
                    <Check size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
                  ) : undefined
                }
                onPress={onClose}
              />
            </View>
          );
        })}
      </View>
    </BottomSheet>
  );
}
