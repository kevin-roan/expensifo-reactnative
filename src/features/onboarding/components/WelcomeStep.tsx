import { View } from "react-native";
import { Coins } from "phosphor-react-native";

import { AppText } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./WelcomeStep.styles";

/**
 * First impression, carried by type and one solid mark: there are no image
 * assets, so the composition is a glyph on an inverted tile, the wordmark at
 * `display`, and a single line of positioning under it.
 */
export function WelcomeStep() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.body}>
      <View style={styles.mark}>
        <Coins
          size={theme.iconSize.xl}
          color={theme.colors.inverseText}
          weight="regular"
        />
      </View>

      <View style={styles.words}>
        <View style={styles.title}>
          <AppText variant="overline" color="textTertiary">
            Personal finance
          </AppText>
          <AppText variant="display">Expensifo</AppText>
        </View>
        <AppText variant="body" color="textSecondary">
          Every record, wallet and category in one quiet, monochrome ledger. Two
          answers and it is yours.
        </AppText>
      </View>
    </View>
  );
}
