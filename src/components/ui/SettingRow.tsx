import { StyleSheet, View } from "react-native";

import { useTheme } from "@/theme";
import { AppText } from "./AppText";
import { ListRow } from "./ListRow";
import { IconTile } from "./IconTile";
import { Toggle } from "./Toggle";
import type { IconName } from "./icons";

type BaseProps = {
  title: string;
  subtitle?: string;
  icon?: IconName;
};

type NavigationRowProps = BaseProps & {
  value?: string;
  onPress?: () => void;
};

/** Settings row that navigates or opens a picker. */
export function SettingNavRow({
  title,
  subtitle,
  icon,
  value,
  onPress,
}: NavigationRowProps) {
  return (
    <ListRow
      title={title}
      subtitle={subtitle}
      left={icon ? <IconTile name={icon} size="sm" variant="surface" /> : undefined}
      right={
        value ? (
          <AppText variant="label" color="textSecondary">
            {value}
          </AppText>
        ) : undefined
      }
      showChevron
      onPress={onPress}
    />
  );
}

type ToggleRowProps = BaseProps & {
  value: boolean;
  onValueChange?: (next: boolean) => void;
};

/** Settings row backed by the native switch. */
export function SettingToggleRow({
  title,
  subtitle,
  icon,
  value,
  onValueChange,
}: ToggleRowProps) {
  return (
    <ListRow
      title={title}
      subtitle={subtitle}
      left={icon ? <IconTile name={icon} size="sm" variant="surface" /> : undefined}
      right={<Toggle value={value} onValueChange={onValueChange} />}
    />
  );
}

type SettingGroupProps = {
  title?: string;
  children: React.ReactNode;
};

/** Grouped card container for settings rows. */
export function SettingGroup({ title, children }: SettingGroupProps) {
  const theme = useTheme();

  return (
    <View style={{ gap: theme.spacing.sm }}>
      {title ? (
        <AppText variant="overline" color="textTertiary">
          {title}
        </AppText>
      ) : null}
      <View
        style={[
          styles.group,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.lg,
            paddingHorizontal: theme.spacing.lg,
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { overflow: "hidden" },
});
