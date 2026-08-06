import { View } from "react-native";
import { Trash } from "phosphor-react-native";

import { ListRow } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./DangerRow.styles";

type DangerRowProps = {
  title: string;
  subtitle: string;
  onPress: () => void;
};

/**
 * Settings row for the one irreversible action of the app. It sits between
 * `SettingNavRow`s, so it wears the same leading tile and the same trailing
 * chevron — the weight of the action is carried by the confirmation flow and
 * the glyph, never by a row geometry that breaks the group's edges.
 */
export function DangerRow({ title, subtitle, onPress }: DangerRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <ListRow
      title={title}
      subtitle={subtitle}
      onPress={onPress}
      left={
        <View style={styles.tile}>
          <Trash size={theme.iconSize.sm} color={theme.colors.icon} weight="regular" />
        </View>
      }
      showChevron
    />
  );
}
