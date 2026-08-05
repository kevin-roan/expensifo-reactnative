import { StyleSheet, View, type ViewStyle } from "react-native";

import { useTheme } from "@/theme";

type DividerProps = {
  inset?: boolean;
  spacingKey?: "none" | "xs" | "sm" | "md" | "lg";
  style?: ViewStyle;
};

export function Divider({ inset = false, spacingKey = "none", style }: DividerProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        {
          height: StyleSheet.hairlineWidth,
          backgroundColor: theme.colors.border,
          marginVertical: theme.spacing[spacingKey],
          marginLeft: inset ? theme.spacing.giant : 0,
        },
        style,
      ]}
    />
  );
}
