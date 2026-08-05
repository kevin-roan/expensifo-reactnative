import { View } from "react-native";
import { CaretRight } from "phosphor-react-native";

import { AppText, Badge, Card } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { CurrencySymbolTile } from "./CurrencySymbolTile";
import { createStyles } from "./MainCurrencyCard.styles";

type MainCurrencyCardProps = {
  /** Null until the user has chosen a main currency. */
  code: string | null;
  name: string;
  symbol: string;
  onPress?: () => void;
};

/** Hero card for the main currency — taps through to the picker. */
export function MainCurrencyCard({ code, name, symbol, onPress }: MainCurrencyCardProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Card variant="outline" elevated="low" onPress={onPress} style={styles.card}>
      <View style={styles.row}>
        <CurrencySymbolTile symbol={code ? symbol : "—"} size="lg" />
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <AppText variant="h2">{code ?? "Not set"}</AppText>
            {code ? <Badge label="Main" variant="solid" /> : null}
          </View>
          <AppText variant="body" color="textSecondary" numberOfLines={1}>
            {code ? name : "Tap to choose your main currency"}
          </AppText>
        </View>
        <CaretRight size={theme.iconSize.md} color={theme.colors.iconMuted} weight="bold" />
      </View>
      <AppText variant="caption" color="textTertiary">
        This is the reference currency for every conversion rate.
      </AppText>
    </Card>
  );
}
