import { View } from "react-native";
import {
  CalendarBlank,
  ChartPieSlice,
  DotsThreeVertical,
  MagnifyingGlass,
} from "phosphor-react-native";

import { IconButton } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { PeriodTitleRow } from "./PeriodTitleRow";
import { createStyles } from "./RecordsAppBar.styles";

type RecordsAppBarProps = {
  periodLabel: string;
  canShift: boolean;
  /** `simplifyHomeAppBar`: a plain bar instead of the raised header panel. */
  simplified: boolean;
  onShiftBack: () => void;
  onShiftForward: () => void;
  onPeriodPress: () => void;
  onStatisticsPress: () => void;
  onSearchPress: () => void;
  /** The overflow menu — one item, Export CSV, as in the reference. */
  onMenuPress: () => void;
};

/**
 * The home app bar: the period picker, statistics and search on the right, and
 * the shiftable period underneath.
 */
export function RecordsAppBar({
  periodLabel,
  canShift,
  simplified,
  onShiftBack,
  onShiftForward,
  onPeriodPress,
  onStatisticsPress,
  onSearchPress,
  onMenuPress,
}: RecordsAppBarProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const content = (
    <>
      <View style={styles.topRow}>
        <View style={styles.actions}>
          <IconButton variant="plain" onPress={onPeriodPress}>
            <CalendarBlank
              size={theme.iconSize.md}
              color={theme.colors.icon}
              weight="bold"
            />
          </IconButton>
          <IconButton variant="plain" onPress={onStatisticsPress}>
            <ChartPieSlice
              size={theme.iconSize.md}
              color={theme.colors.icon}
              weight="bold"
            />
          </IconButton>
          <IconButton variant="plain" onPress={onSearchPress}>
            <MagnifyingGlass
              size={theme.iconSize.md}
              color={theme.colors.icon}
              weight="bold"
            />
          </IconButton>
          <IconButton variant="plain" onPress={onMenuPress}>
            <DotsThreeVertical
              size={theme.iconSize.md}
              color={theme.colors.icon}
              weight="bold"
            />
          </IconButton>
        </View>
      </View>

      <PeriodTitleRow
        label={periodLabel}
        canShift={canShift}
        onShiftBack={onShiftBack}
        onShiftForward={onShiftForward}
        onPress={onPeriodPress}
      />
    </>
  );

  if (simplified) return <View style={styles.plain}>{content}</View>;

  return <View style={styles.hero}>{content}</View>;
}
