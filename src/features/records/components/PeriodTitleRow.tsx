import { View } from "react-native";
import { CaretLeft, CaretRight } from "phosphor-react-native";

import { AppText, IconButton } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { createStyles } from "./PeriodTitleRow.styles";

type PeriodTitleRowProps = {
  label: string;
  /** False for the "all records" view, which has no neighbouring period. */
  canShift: boolean;
  onShiftBack: () => void;
  onShiftForward: () => void;
  onPress: () => void;
};

/** `◀ May 2026 ▶` — the period the list is showing, and the way to move it. */
export function PeriodTitleRow({
  label,
  canShift,
  onShiftBack,
  onShiftForward,
  onPress,
}: PeriodTitleRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.row}>
      <IconButton
        variant="plain"
        size="sm"
        disabled={!canShift}
        onPress={onShiftBack}
      >
        <CaretLeft size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
      </IconButton>

      <AppText
        variant="h2"
        numberOfLines={1}
        align="center"
        style={styles.label}
        onPress={onPress}
      >
        {label}
      </AppText>

      <IconButton
        variant="plain"
        size="sm"
        disabled={!canShift}
        onPress={onShiftForward}
      >
        <CaretRight size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
      </IconButton>
    </View>
  );
}
