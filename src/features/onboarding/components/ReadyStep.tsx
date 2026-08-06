import { View } from "react-native";
import { Check } from "phosphor-react-native";

import { AppText, Divider } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./ReadyStep.styles";

type ReadyStepProps = {
  currencyLabel: string;
  walletLabel: string;
};

/** Confirmation: what was set, and one way forward. */
export function ReadyStep({ currencyLabel, walletLabel }: ReadyStepProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const rows = [
    { label: "Main currency", value: currencyLabel },
    { label: "Wallet", value: walletLabel },
  ];

  return (
    <View style={styles.body}>
      <View style={styles.mark}>
        <Check size={theme.iconSize.xl} color={theme.colors.inverseText} weight="bold" />
      </View>

      <View style={styles.words}>
        <View style={styles.title}>
          <AppText variant="overline" color="textTertiary">
            Setup complete
          </AppText>
          <AppText variant="h1">Ready when you are</AppText>
        </View>
        <AppText variant="body" color="textSecondary">
          Add your first record from the button in the middle of the tab bar.
        </AppText>
      </View>

      <View style={styles.summary}>
        {rows.map((row, index) => (
          <View key={row.label}>
            {index > 0 ? <Divider /> : null}
            <View style={styles.row}>
              <AppText variant="label" color="textSecondary">
                {row.label}
              </AppText>
              <AppText variant="bodyStrong" numberOfLines={1} style={styles.value}>
                {row.value}
              </AppText>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
