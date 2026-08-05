import { StyleSheet, View, type ViewStyle } from "react-native";

import { useTheme } from "@/theme";
import { AppText } from "./AppText";
import { Button } from "./Button";
import { IconTile } from "./IconTile";
import type { IconName } from "./icons";

type EmptyStateProps = {
  icon?: IconName;
  title: string;
  description?: string;
  actionLabel?: string;
  onActionPress?: () => void;
  style?: ViewStyle;
};

export function EmptyState({
  icon = "note",
  title,
  description,
  actionLabel,
  onActionPress,
  style,
}: EmptyStateProps) {
  const theme = useTheme();

  return (
    <View style={[styles.wrapper, { gap: theme.spacing.md, padding: theme.spacing.xxl }, style]}>
      <IconTile name={icon} size="lg" variant="outline" shape="circle" />
      <AppText variant="h3" align="center">
        {title}
      </AppText>
      {description ? (
        <AppText variant="body" color="textSecondary" align="center">
          {description}
        </AppText>
      ) : null}
      {actionLabel ? (
        <Button label={actionLabel} onPress={onActionPress} variant="outline" size="sm" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: "center", justifyContent: "center" },
});
