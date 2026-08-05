import { View } from "react-native";
import { Warning } from "phosphor-react-native";

import { AppText, Button, Card } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { createStyles } from "./DangerZoneCard.styles";

type DangerZoneCardProps = {
  title: string;
  description: string;
  actionLabel: string;
  onPress: () => void;
};

/** Outlined card holding the single irreversible action of the app. */
export function DangerZoneCard({
  title,
  description,
  actionLabel,
  onPress,
}: DangerZoneCardProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Card variant="outline" style={styles.card}>
      <View style={styles.heading}>
        <Warning size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
        <View style={styles.copy}>
          <AppText variant="title">{title}</AppText>
          <AppText variant="caption" color="textSecondary">
            {description}
          </AppText>
        </View>
      </View>
      <Button label={actionLabel} variant="destructive" size="sm" fullWidth onPress={onPress} />
    </Card>
  );
}
