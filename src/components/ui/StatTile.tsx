import { View, type ViewStyle } from "react-native";

import { useTheme, useThemedStyles } from "@/theme";
import { AppText } from "./AppText";
import { AmountText } from "./AmountText";
import { IconTile } from "./IconTile";
import { createStyles } from "./StatTile.styles";
import type { IconName } from "./icons";

type StatTileProps = {
  label: string;
  value: string;
  icon?: IconName;
  direction?: "income" | "expense" | "neutral";
  variant?: "surface" | "outline" | "onInverse";
  style?: ViewStyle;
};

/** Compact income / expense summary tile used on dashboards. */
export function StatTile({
  label,
  value,
  icon,
  direction = "neutral",
  variant = "surface",
  style,
}: StatTileProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const onInverse = variant === "onInverse";

  return (
    <View style={[styles.tile, styles[variant], style]}>
      {icon ? (
        <IconTile name={icon} size="sm" variant={onInverse ? "outline" : "surface"} shape="circle" />
      ) : null}
      <View style={styles.text}>
        <AppText
          variant="caption"
          tint={onInverse ? theme.colors.textTertiary : theme.colors.textSecondary}
        >
          {label}
        </AppText>
        <AmountText
          value={value}
          direction={direction}
          variant="amount"
          tint={onInverse ? theme.colors.inverseText : undefined}
        />
      </View>
    </View>
  );
}
