import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { ArrowsDownUp, CaretRight } from "phosphor-react-native";

import {
  AppText,
  Divider,
  FloatingAddButton,
  IconButton,
  Screen,
  ScreenHeader,
} from "@/components/ui";
import { totalBalanceLabel, wallets, walletSortOptions } from "@/placeholders";
import { walletsScreenCopy } from "@/placeholders/walletsExtra";
import { useTheme, useThemedStyles } from "@/theme";

import { CurrencyBreakdownSheet } from "../components/CurrencyBreakdownSheet";
import { OptionSheet } from "../components/OptionSheet";
import { WalletListRow } from "../components/WalletListRow";
import { createStyles } from "./WalletsScreen.styles";

/** Wallets tab: total balance header over the wallet list. */
export function WalletsScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const [breakdownVisible, setBreakdownVisible] = useState(false);
  const [sortSheetVisible, setSortSheetVisible] = useState(false);

  return (
    <Screen padded={false}>
      <ScreenHeader
        title={walletsScreenCopy.title}
        style={styles.header}
        right={
          <IconButton variant="surface" onPress={() => setSortSheetVisible(true)}>
            <ArrowsDownUp
              size={theme.iconSize.md}
              color={theme.colors.icon}
              weight="bold"
            />
          </IconButton>
        }
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.balanceBlock}>
          <Pressable
            onPress={() => router.push("/wallets/select")}
            style={styles.filterRow}
          >
            <AppText variant="caption" color="textSecondary">
              {walletsScreenCopy.allAccountsLabel}
            </AppText>
            <CaretRight
              size={theme.iconSize.xs}
              color={theme.colors.iconMuted}
              weight="bold"
            />
          </Pressable>
          <Pressable onPress={() => setBreakdownVisible(true)}>
            <AppText variant="amountHero">{totalBalanceLabel}</AppText>
          </Pressable>
        </View>

        <Divider />

        <View style={styles.list}>
          {wallets.map((wallet, index) => (
            <View key={wallet.id}>
              {index > 0 ? <Divider /> : null}
              <WalletListRow
                wallet={wallet}
                onPress={() =>
                  router.push({ pathname: "/wallets/edit", params: { id: wallet.id } })
                }
              />
            </View>
          ))}
        </View>
      </ScrollView>

      <FloatingAddButton onPress={() => router.push("/wallets/edit")} />

      <CurrencyBreakdownSheet
        visible={breakdownVisible}
        onClose={() => setBreakdownVisible(false)}
      />
      <OptionSheet
        visible={sortSheetVisible}
        title={walletsScreenCopy.sortTitle}
        options={walletSortOptions}
        selectedKey="custom"
        onClose={() => setSortSheetVisible(false)}
      />
    </Screen>
  );
}
