import { View } from "react-native";

import { AppText, Badge, Card } from "@/components/ui";
import { useThemedStyles } from "@/theme";
import { createStyles } from "./AppIdentityCard.styles";

type AppIdentityCardProps = {
  appName: string;
  tagline: string;
  versionLabel: string;
  licenseLabel: string;
};

/** App mark, name, version and license badge. The mark is pure geometry — no image. */
export function AppIdentityCard({
  appName,
  tagline,
  versionLabel,
  licenseLabel,
}: AppIdentityCardProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <Card variant="surface" radiusKey="xl" style={styles.card}>
      <View style={styles.mark}>
        <View style={styles.markDisc} />
        <View style={styles.markBar} />
        <View style={styles.markBarShort} />
      </View>

      <View style={styles.copy}>
        <AppText variant="h1">{appName}</AppText>
        <AppText variant="caption" color="textSecondary" align="center">
          {tagline}
        </AppText>
        <AppText variant="caption" color="textTertiary">
          {versionLabel}
        </AppText>
      </View>

      <Badge label={licenseLabel} variant="outline" />
    </Card>
  );
}
