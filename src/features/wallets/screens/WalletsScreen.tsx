import { useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import { router } from "expo-router";

import {
  ActionSheet,
  Button,
  Divider,
  EmptyState,
  FloatingAddButton,
  Screen,
  ScreenHeader,
} from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { ReorderableWalletList } from "../components/ReorderableWalletList";
import { WalletRow } from "../components/WalletRow";
import { WalletSortSheet } from "../components/WalletSortSheet";
import { WalletsBalanceHeader } from "../components/WalletsBalanceHeader";
import { WalletsHeaderActions } from "../components/WalletsHeaderActions";
import { useWalletsTab } from "../hooks/useWalletsTab";
import type { WalletListItem } from "../types";
import { createStyles } from "./WalletsScreen.styles";

/** Wallets tab: total balance, the wallet list, and its three modes. */
export function WalletsScreen() {
  const styles = useThemedStyles(createStyles);
  const tab = useWalletsTab();
  const [sortVisible, setSortVisible] = useState(false);
  const [overflowVisible, setOverflowVisible] = useState(false);
  const [longPressed, setLongPressed] = useState<WalletListItem | null>(null);
  const pendingOrder = useRef<number[]>([]);

  const openEditor = (id: number) =>
    router.push({ pathname: "/wallets/edit", params: { id: String(id) } });

  return (
    <Screen padded={false}>
      <ScreenHeader
        drawn
        title={tab.showArchived ? "Archived wallets" : "Wallets"}
        style={styles.header}
        onBack={
          tab.showArchived
            ? tab.closeArchived
            : tab.reorderMode
              ? tab.cancelReorder
              : undefined
        }
        right={
          <WalletsHeaderActions
            reorderMode={tab.reorderMode}
            showArchived={tab.showArchived}
            onSort={() => setSortVisible(true)}
            onOverflow={() => setOverflowVisible(true)}
            onConfirmOrder={() => tab.confirmOrder(pendingOrder.current)}
          />
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, tab.showArchived && styles.contentTop]}
      >
        {/* The hero panel is its own tonal step, so it needs no rule under it. */}
        {tab.showArchived ? null : (
          <WalletsBalanceHeader
            totals={tab.totals}
            expanded={tab.breakdownOpen}
            onPressLabel={() => router.push("/wallets/select")}
            onPressTotal={tab.toggleBreakdown}
          />
        )}

        {tab.items.length === 0 && !tab.loading ? (
          <EmptyState
            icon="wallet"
            title={tab.showArchived ? "No archived wallets" : "No wallets yet"}
            description={
              tab.showArchived
                ? "Wallets you archive are kept here with their records."
                : "Add a wallet to start tracking a balance."
            }
          />
        ) : tab.reorderMode ? (
          <ReorderableWalletList
            wallets={tab.items}
            onOrderChange={(ids) => {
              pendingOrder.current = ids;
            }}
          />
        ) : (
          <View>
            {tab.items.map((wallet, index) => (
              <View key={wallet.id}>
                {index > 0 ? <Divider /> : null}
                <WalletRow
                  wallet={wallet}
                  onPress={() => openEditor(wallet.id)}
                  onLongPress={
                    tab.showArchived ? undefined : () => setLongPressed(wallet)
                  }
                />
              </View>
            ))}
          </View>
        )}

        {tab.hasFilter && !tab.showArchived ? (
          <Button
            label="Show all wallets"
            variant="ghost"
            size="sm"
            onPress={tab.clearFilter}
          />
        ) : null}
      </ScrollView>

      {tab.showArchived || tab.reorderMode ? null : (
        <FloatingAddButton onPress={() => router.push("/wallets/edit")} />
      )}

      <WalletSortSheet
        visible={sortVisible}
        selected={tab.sortOption}
        onClose={() => setSortVisible(false)}
        onApply={tab.applySort}
      />
      <ActionSheet
        visible={overflowVisible}
        onClose={() => setOverflowVisible(false)}
        actions={[
          {
            key: "archived",
            label: tab.showArchived ? "Show active wallets" : "Show archived wallets",
            onPress: tab.showArchived ? tab.closeArchived : tab.openArchived,
          },
        ]}
      />
      <ActionSheet
        visible={longPressed !== null}
        title={longPressed?.name}
        onClose={() => setLongPressed(null)}
        actions={[
          {
            key: "predefined",
            label: longPressed?.isPredefined
              ? "Already predefined for new records"
              : "Set as predefined for new records",
            description: "This wallet is pre-selected when adding new entries.",
            disabled: longPressed?.isPredefined,
            onPress: () => {
              if (longPressed) void tab.setPredefined(longPressed.id);
            },
          },
        ]}
      />
    </Screen>
  );
}
