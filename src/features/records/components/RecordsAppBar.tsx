import { Pressable, View } from "react-native";
import { CalendarBlank, ChartPieSlice, MagnifyingGlass, User } from "phosphor-react-native";

import { AppText, GradientView, IconButton } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { PeriodTitleRow } from "./PeriodTitleRow";
import { createStyles } from "./RecordsAppBar.styles";

type RecordsAppBarProps = {
  profileName: string;
  periodLabel: string;
  canShift: boolean;
  /** `simplifyHomeAppBar`: a plain bar instead of the gradient header. */
  simplified: boolean;
  onProfilePress: () => void;
  onShiftBack: () => void;
  onShiftForward: () => void;
  onPeriodPress: () => void;
  onStatisticsPress: () => void;
  onSearchPress: () => void;
};

/**
 * The home app bar: the active profile on the left, the period picker,
 * statistics and search on the right, and the shiftable period underneath.
 */
export function RecordsAppBar({
  profileName,
  periodLabel,
  canShift,
  simplified,
  onProfilePress,
  onShiftBack,
  onShiftForward,
  onPeriodPress,
  onStatisticsPress,
  onSearchPress,
}: RecordsAppBarProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const content = (
    <>
      <View style={styles.topRow}>
        <Pressable
          onPress={onProfilePress}
          style={({ pressed }) => [
            styles.profile,
            pressed && { opacity: theme.opacity.pressed },
          ]}
        >
          <User size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
          <AppText variant="labelStrong" numberOfLines={1}>
            {profileName}
          </AppText>
        </Pressable>

        <View style={styles.actions}>
          <IconButton variant="surface" onPress={onPeriodPress}>
            <CalendarBlank
              size={theme.iconSize.md}
              color={theme.colors.icon}
              weight="bold"
            />
          </IconButton>
          <IconButton variant="surface" onPress={onStatisticsPress}>
            <ChartPieSlice
              size={theme.iconSize.md}
              color={theme.colors.icon}
              weight="bold"
            />
          </IconButton>
          <IconButton variant="surface" onPress={onSearchPress}>
            <MagnifyingGlass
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

  return (
    <GradientView preset="hero" direction="vertical" style={styles.hero}>
      {content}
    </GradientView>
  );
}
