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
    // No trailing margin: the space below a section header belongs to the
    // parent's `gap`, so hiding the header never leaves a hole behind it.
    <View style={[styles.row, style]}>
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
