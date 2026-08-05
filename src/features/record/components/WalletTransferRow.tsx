import { Pressable, View } from "react-native";
import { ArrowRight } from "phosphor-react-native";

import { AppText, IconTile } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { editorCopy } from "../copy";
import { createStyles } from "./RecordFields.styles";

type WalletTransferRowProps = {
  sourceLabel: string;
  destinationLabel: string;
  /** A transfer is only offered for an expense with somewhere to send money. */
  showTransfer: boolean;
  hasDestination: boolean;
  onPressSource: () => void;
  onPressDestination: () => void;
};

/**
 * Source wallet and, for an expense with more than one active wallet, the
 * destination it transfers to. One record, two wallets — never two records.
 */
export function WalletTransferRow({
  sourceLabel,
  destinationLabel,
  showTransfer,
  hasDestination,
  onPressSource,
  onPressDestination,
}: WalletTransferRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.row}>
      <IconTile name="wallet" size="sm" variant="surface" />
      <Pressable
        onPress={onPressSource}
        style={({ pressed }) => [styles.half, pressed && styles.pressed]}
      >
        <AppText variant="caption" color="textTertiary">
          {editorCopy.walletLabel}
        </AppText>
        <AppText variant="bodyMedium" numberOfLines={1}>
          {sourceLabel}
        </AppText>
      </Pressable>
      {showTransfer ? (
        <>
          <View style={styles.separator}>
            <ArrowRight size={theme.iconSize.sm} color={theme.colors.iconMuted} />
          </View>
          <Pressable
            onPress={onPressDestination}
            style={({ pressed }) => [styles.half, pressed && styles.pressed]}
          >
            <AppText variant="caption" color="textTertiary">
              {editorCopy.destinationLabel}
            </AppText>
            <AppText
              variant="bodyMedium"
              color={hasDestination ? "text" : "textTertiary"}
              numberOfLines={1}
            >
              {destinationLabel}
            </AppText>
          </Pressable>
        </>
      ) : null}
    </View>
  );
}
