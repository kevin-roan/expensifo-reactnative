import { View, type ViewStyle } from "react-native";

import { useTheme } from "@/theme";
import { AppText } from "./AppText";
import { AmountText } from "./AmountText";
import { IconTile } from "./IconTile";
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
  const onInverse = variant === "onInverse";

  return (
    <View
      style={[
        {
          flex: 1,
          flexDirection: "row",
          alignItems: "center",
          gap: theme.spacing.md,
          padding: theme.spacing.md,
          borderRadius: theme.radius.md,
          backgroundColor: onInverse
            ? "rgba(255,255,255,0.06)"
            : variant === "surface"
              ? theme.colors.surface
              : "transparent",
          borderWidth: variant === "outline" ? 0.5 : 0,
          borderColor: theme.colors.border,
        },
        style,
      ]}
    >
      {icon ? (
        <IconTile name={icon} size="sm" variant={onInverse ? "outline" : "surface"} shape="circle" />
      ) : null}
      <View style={{ gap: 2 }}>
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
