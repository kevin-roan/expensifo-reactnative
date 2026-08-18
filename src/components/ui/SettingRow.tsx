import { View } from "react-native";

import { useThemedStyles } from "@/theme";
import { AppText } from "./AppText";
import { createStyles } from "./SettingRow.styles";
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
          // App-supplied, but a font or locale name is long enough to squeeze
          // the title it sits beside down to nothing.
          <AppText variant="label" color="textSecondary" numberOfLines={1}>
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
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.section}>
      {title ? (
        <AppText variant="overline" color="textTertiary">
          {title}
        </AppText>
      ) : null}
      <View style={styles.group}>{children}</View>
    </View>
  );
}
