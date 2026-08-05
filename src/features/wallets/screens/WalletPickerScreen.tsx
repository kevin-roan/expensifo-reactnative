import { View } from "react-native";
import { router } from "expo-router";

import { Divider, Screen, ScreenHeader, SearchBar } from "@/components/ui";
import { wallets } from "@/placeholders";
import { walletPickerCopy } from "@/placeholders/walletsExtra";
import { useThemedStyles } from "@/theme";

import { WalletSelectRow } from "../components/WalletSelectRow";
import { createStyles } from "./WalletPickerScreen.styles";

/** Wallet picker page. */
export function WalletPickerScreen() {
  const styles = useThemedStyles(createStyles);

  return (
    <Screen padded={false} scroll contentContainerStyle={styles.content}>
      <ScreenHeader centered title={walletPickerCopy.title} onBack={() => router.back()} />
      <SearchBar value="" placeholder={walletPickerCopy.searchPlaceholder} />
      <View style={styles.list}>
        {wallets.map((wallet, index) => (
          <View key={wallet.id}>
            {index > 0 ? <Divider /> : null}
            <WalletSelectRow
              wallet={wallet}
              selected={index === 0}
              onPress={() => router.back()}
            />
          </View>
        ))}
      </View>
    </Screen>
  );
}
