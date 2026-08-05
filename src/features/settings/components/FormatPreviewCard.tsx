import { View } from "react-native";

import { AmountText, AppText, Badge, Surface } from "@/components/ui";
import { useThemedStyles } from "@/theme";
import { customizationPreview } from "@/placeholders/settingsRoot";
import { createStyles } from "./FormatPreviewCard.styles";

/** Static sample row so the customization choices read as visible output. */
export function FormatPreviewCard() {
  const styles = useThemedStyles(createStyles);

  return (
    <Surface radiusKey="lg" style={styles.surface}>
      <View style={styles.header}>
        <AppText variant="overline" color="textTertiary">
          {customizationPreview.title}
        </AppText>
        <Badge label={customizationPreview.walletLabel} variant="outline" />
      </View>
      <View style={styles.row}>
        <View style={styles.meta}>
          <AppText variant="bodyStrong">{customizationPreview.recordTitle}</AppText>
          <AppText variant="caption" color="textSecondary">
            {customizationPreview.dateLabel}
          </AppText>
        </View>
        <AmountText value={customizationPreview.amountLabel} variant="h2" />
      </View>
      <AppText variant="caption" color="textTertiary">
        {customizationPreview.caption}
      </AppText>
    </Surface>
  );
}
