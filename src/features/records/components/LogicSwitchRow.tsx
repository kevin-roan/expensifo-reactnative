import { View } from "react-native";

import { AppText, Toggle } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./LogicSwitchRow.styles";

type LogicSwitchRowProps = {
  title: string;
  /** True is OR, false is AND — the reference labels the switch both ways. */
  value: boolean;
  onChange: (value: boolean) => void;
  /** What the current position means, spelled out under the switch. */
  explanation: string;
};

/** An AND / OR switch for one of the two filter-combination rules. */
export function LogicSwitchRow({
  title,
  value,
  onChange,
  explanation,
}: LogicSwitchRowProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.section}>
      <View style={styles.row}>
        <AppText variant="overline" color="textTertiary" style={styles.title}>
          {title}
        </AppText>
        <AppText variant="caption" color={value ? "textTertiary" : "text"}>
          AND
        </AppText>
        <Toggle value={value} onValueChange={onChange} />
        <AppText variant="caption" color={value ? "text" : "textTertiary"}>
          OR
        </AppText>
      </View>
      <AppText variant="caption" color="textSecondary">
        {explanation}
      </AppText>
    </View>
  );
}
