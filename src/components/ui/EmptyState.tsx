import { View, type ViewStyle } from "react-native";

import { useThemedStyles } from "@/theme";
import { AppText } from "./AppText";
import { Button } from "./Button";
import { createStyles } from "./EmptyState.styles";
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
  const styles = useThemedStyles(createStyles);

  return (
    <View style={[styles.wrapper, style]}>
      <IconTile name={icon} size="lg" variant="outline" shape="circle" />
      <View style={styles.text}>
        <AppText variant="h3" align="center">
          {title}
        </AppText>
        {description ? (
          <AppText variant="body" color="textSecondary" align="center">
            {description}
          </AppText>
        ) : null}
      </View>
      {actionLabel ? (
        <Button label={actionLabel} onPress={onActionPress} variant="outline" size="sm" />
      ) : null}
    </View>
  );
}
