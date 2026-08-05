import { View } from "react-native";

import { AppText, SegmentedControl } from "@/components/ui";
import type { PeriodOption } from "@/models";
import { useThemedStyles } from "@/theme";
import { createStyles } from "./PeriodTabs.styles";

type PeriodTabsProps = {
  title?: string;
  options: PeriodOption[];
  selectedKey: string;
};

/** Segmented period picker. */
export function PeriodTabs({ title, options, selectedKey }: PeriodTabsProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.block}>
      {title ? (
        <AppText variant="overline" color="textTertiary">
          {title}
        </AppText>
      ) : null}
      <SegmentedControl
        segments={options.map((option) => ({ key: option.key, label: option.label }))}
        value={selectedKey}
      />
    </View>
  );
}
