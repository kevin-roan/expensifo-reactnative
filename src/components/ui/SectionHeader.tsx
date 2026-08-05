import { Pressable, StyleSheet, View, type ViewStyle } from "react-native";

import { useTheme } from "@/theme";
import { AppText } from "./AppText";

type SectionHeaderProps = {
  title: string;
  actionLabel?: string;
  onActionPress?: () => void;
  variant?: "h3" | "overline" | "title";
  style?: ViewStyle;
};

export function SectionHeader({
  title,
  actionLabel,
  onActionPress,
  variant = "h3",
  style,
}: SectionHeaderProps) {
  const theme = useTheme();

  return (
    <View style={[styles.row, { marginBottom: theme.spacing.md }, style]}>
      <AppText variant={variant} color={variant === "overline" ? "textTertiary" : "text"}>
        {title}
      </AppText>
      {actionLabel ? (
        <Pressable
          onPress={onActionPress}
          hitSlop={theme.layout.hitSlop}
          style={({ pressed }) => pressed && { opacity: theme.opacity.pressed }}
        >
          <AppText variant="label" color="textSecondary">
            {actionLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
