import { useState } from "react";
import { View } from "react-native";
import { Check } from "phosphor-react-native";

import { BottomSheet, Button, CheckRow, Divider, ListRow } from "@/components/ui";
import type { WalletSortOption } from "@/db/repositories/wallets";
import { useSeedOnOpen } from "@/hooks/useSeededState";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./WalletSortSheet.styles";


const OPTIONS: readonly { key: WalletSortOption; label: string }[] = [
  { key: "original", label: "Custom order" },
  { key: "byName", label: "Name (alphabetically)" },
  { key: "byAmountAsc", label: "Amount (ascending)" },
  { key: "byAmountDesc", label: "Amount (descending)" },
];

type WalletSortSheetProps = {
  visible: boolean;
  selected: WalletSortOption;
  onClose: () => void;
  onApply: (option: WalletSortOption, makeDefault: boolean) => void;
};

/** Order-by sheet: a pending choice, the default checkbox, then Apply. */
export function WalletSortSheet({
  visible,
  selected,
  onClose,
  onApply,
}: WalletSortSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const [pending, setPending] = useState<WalletSortOption>(selected);
  const [makeDefault, setMakeDefault] = useState(false);

  // Reopening starts again from the ordering the list is actually showing.
  useSeedOnOpen(visible, () => {
    setPending(selected);
    setMakeDefault(false);
  });

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Order by">
      <CheckRow
        label="Make it default"
        checked={makeDefault}
        onToggle={() => setMakeDefault((value) => !value)}
      />
      <Divider />
      <View style={styles.list}>
        {OPTIONS.map((option) => (
          <ListRow
            key={option.key}
            title={option.label}
            onPress={() => setPending(option.key)}
            right={
              option.key === pending ? (
                <Check size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
              ) : undefined
            }
          />
        ))}
      </View>
      <Button
        label="Apply"
        fullWidth
        onPress={() => {
          onClose();
          onApply(pending, makeDefault);
        }}
      />
    </BottomSheet>
  );
}
