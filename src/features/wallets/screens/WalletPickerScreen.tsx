import { View } from "react-native";
import { router } from "expo-router";

import { Button, CheckRow, Divider, EmptyState, Screen, ScreenHeader } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { WalletSelectRow } from "../components/WalletSelectRow";
import { useWalletPicker } from "../hooks/useWalletPicker";
import { createStyles } from "./WalletPickerScreen.styles";

type WalletPickerScreenProps = {
  /** "filter" picks the wallets tab's selection; "move" retargets records. */
  purpose?: string;
  /** The wallet being deleted, excluded from the list. */
  from?: string;
};

/** Wallet picker — multi-select for the tab filter, single for a record move. */
export function WalletPickerScreen({ purpose, from }: WalletPickerScreenProps) {
  const styles = useThemedStyles(createStyles);
  const mode = purpose === "move" ? "move" : "filter";
  const excludeId = from ? Number(from) : null;
  const picker = useWalletPicker(mode, excludeId);
  const multiSelect = mode === "filter";

  const footer = multiSelect ? (
    <View style={styles.footer}>
      <Button label="Apply" size="lg" fullWidth onPress={picker.applyFilter} />
    </View>
  ) : undefined;

  return (
    <Screen padded={false} scroll contentContainerStyle={styles.content} footer={footer}>
      <ScreenHeader centered title="Select wallet" onBack={() => router.back()} />

      {picker.items.length === 0 && !picker.loading ? (
        <EmptyState icon="wallet" title="No wallets available" />
      ) : (
        <View style={styles.list}>
          {multiSelect ? (
            <View style={styles.selectAll}>
              <CheckRow
                label={picker.allSelected ? "Deselect all" : "Select all"}
                checked={picker.allSelected}
                onToggle={picker.toggleAll}
              />
            </View>
          ) : null}
          {picker.items.map((wallet, index) => (
            <View key={wallet.id}>
              {index > 0 ? <Divider /> : null}
              <WalletSelectRow
                wallet={wallet}
                multiSelect={multiSelect}
                selected={picker.selected.includes(wallet.id)}
                onPress={() =>
                  multiSelect
                    ? picker.toggle(wallet.id)
                    : void picker.moveRecordsAndDelete(wallet.id)
                }
              />
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}
