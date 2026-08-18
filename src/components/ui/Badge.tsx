import { View, type ViewStyle } from "react-native";

import { useTheme, useThemedStyles } from "@/theme";
import { AppText } from "./AppText";
import { createStyles } from "./Badge.styles";

type BadgeProps = {
  label: string;
  variant?: "solid" | "soft" | "outline";
  style?: ViewStyle;
};

export function Badge({ label, variant = "soft", style }: BadgeProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={[styles.badge, styles[variant], style]}>
      <AppText
        variant="caption"
        tint={variant === "solid" ? theme.colors.onAccent : theme.colors.textSecondary}
        // A badge carries a tag name in the record list — the user's own words.
        numberOfLines={1}
      >
        {label}
      </AppText>
    </View>
  );
}
