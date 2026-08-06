import { ScrollView, View } from "react-native";

import { AppText, TextField } from "@/components/ui";
import { IconPickerRow } from "@/features/wallets/components/IconPickerRow";
import { useTheme, useThemedStyles } from "@/theme";

import type { WalletDraft } from "../hooks/useWalletDraft";
import { createStyles } from "./WalletStep.styles";

type WalletStepProps = {
  draft: WalletDraft;
  /** The main currency just chosen, shown so the balance is unambiguous. */
  currencyCode: string;
};

/** Name, glyph and opening balance — the same three fields the wallet form has. */
export function WalletStep({ draft, currencyCode }: WalletStepProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.intro}>
        <AppText variant="h2">Your first wallet</AppText>
        <AppText variant="body" color="textSecondary">
          An account to file records against — cash, a card, a bank. More can
          follow later.
        </AppText>
      </View>

      <View style={styles.fields}>
        <TextField
          label="Name"
          placeholder="Cash"
          value={draft.name}
          onChangeText={draft.setName}
          helperText={draft.nameError ? "Please enter the wallet name" : undefined}
        />
        <TextField
          // An opening balance is money, so it is typed in the mono face.
          style={theme.typography.amount}
          label={`Opening balance (${currencyCode})`}
          placeholder="0"
          keyboardType="numbers-and-punctuation"
          value={draft.balanceText}
          onChangeText={draft.setBalanceText}
        />
      </View>

      <IconPickerRow selected={draft.icon} onSelect={draft.setIcon} />
    </ScrollView>
  );
}
