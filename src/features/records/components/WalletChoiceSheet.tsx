import { useState } from "react";
import { ScrollView, View } from "react-native";
import { Check } from "phosphor-react-native";

import { AmountText, BottomSheet, Button, EmptyState, ListRow } from "@/components/ui";
import { useSeedOnOpen } from "@/hooks/useSeededState";
import { useTheme, useThemedStyles } from "@/theme";

import type { WalletOption } from "../types";
import { createStyles } from "./WalletChoiceSheet.styles";

type WalletChoiceSheetProps = {
  visible: boolean;
  title: string;
  wallets: WalletOption[];
  /** Multi-select drives the home filter; single-select moves records. */
  multiSelect: boolean;
  /** The wallets already in the filter. Empty means every wallet. */
  selectedIds: number[];
  onConfirm: (ids: number[]) => void;
  onClose: () => void;
};

/** The wallet list behind the summary's wallet row and "Move to wallet". */
export function WalletChoiceSheet({
  visible,
  title,
  wallets,
  multiSelect,
  selectedIds,
  onConfirm,
  onClose,
}: WalletChoiceSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const [draft, setDraft] = useState<number[]>(selectedIds);

  // Re-opening starts again from the wallets the filter actually holds.
  useSeedOnOpen(visible, () => setDraft(selectedIds));

  const press = (id: number) => {
    if (!multiSelect) {
      onConfirm([id]);
      return;
    }
    setDraft((current) =>
      current.includes(id)
        ? current.filter((candidate) => candidate !== id)
        : [...current, id],
    );
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={title}
      footer={
        multiSelect ? (
          <View style={styles.footer}>
            <Button
              label="All wallets"
              variant="ghost"
              onPress={() => onConfirm([])}
              style={styles.footerButton}
            />
            <Button
              label="Apply"
              variant="primary"
              onPress={() => onConfirm(draft)}
              style={styles.footerButton}
            />
          </View>
        ) : undefined
      }
    >
      {wallets.length === 0 ? (
        <EmptyState icon="wallet" title="No wallets yet" />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          style={styles.scroll}
          contentContainerStyle={styles.content}
        >
          {wallets.map((wallet) => {
            const selected = multiSelect && draft.includes(wallet.id);
            return (
              <ListRow
                key={wallet.id}
                title={wallet.name}
                onPress={() => press(wallet.id)}
                right={
                  // Balances are money: mono, and in the same trailing column
                  // in both modes so the digits stack.
                  <View style={styles.trailing}>
                    {multiSelect ? (
                      <View style={[styles.check, !selected && styles.checkEmpty]}>
                        {selected ? (
                          <Check
                            size={theme.iconSize.xs}
                            color={theme.colors.onAccent}
                            weight="bold"
                          />
                        ) : null}
                      </View>
                    ) : null}
                    <AmountText
                      value={wallet.balanceLabel}
                      variant="amountSmall"
                      tint={theme.colors.textSecondary}
                    />
                  </View>
                }
              />
            );
          })}
        </ScrollView>
      )}
    </BottomSheet>
  );
}
