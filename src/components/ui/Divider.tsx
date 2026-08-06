import { StyleSheet, View, type ViewStyle } from "react-native";

import { useTheme } from "@/theme";

type DividerProps = {
  /**
   * Start the rule at the label rather than the card edge. `true` assumes the
   * 36pt `IconTile` most rows lead with; pass `"md"` where the row leads with a
   * 44pt tile or avatar, so the rule still begins exactly where the label does.
   */
  inset?: boolean | "sm" | "md";
  spacingKey?: "none" | "xs" | "sm" | "md" | "lg";
  style?: ViewStyle;
};

export function Divider({ inset = false, spacingKey = "none", style }: DividerProps) {
  const theme = useTheme();

  const insetWidth = inset
    ? theme.layout.dividerInset[inset === true ? "sm" : inset]
    : 0;

  return (
    <View
      style={[
        {
          height: StyleSheet.hairlineWidth,
          backgroundColor: theme.colors.border,
          marginVertical: theme.spacing[spacingKey],
          marginLeft: insetWidth,
        },
        style,
      ]}
    />
  );
}
