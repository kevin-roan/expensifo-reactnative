import { View } from "react-native";
import { ChartPieSlice, FunnelSimple, MagnifyingGlass } from "phosphor-react-native";

import { IconButton, ScreenHeader } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { createStyles } from "./RecordsAppBar.styles";

type RecordsAppBarProps = {
  title: string;
  subtitle?: string;
  onSearchPress: () => void;
  onStatisticsPress: () => void;
  onFilterPress: () => void;
};

/** Records app bar: title, period subtitle and the three header actions. */
export function RecordsAppBar({
  title,
  subtitle,
  onSearchPress,
  onStatisticsPress,
  onFilterPress,
}: RecordsAppBarProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <ScreenHeader
      title={title}
      subtitle={subtitle}
      right={
        <View style={styles.actions}>
          <IconButton variant="surface" onPress={onSearchPress}>
            <MagnifyingGlass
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
          <IconButton variant="surface" onPress={onFilterPress}>
            <FunnelSimple
              size={theme.iconSize.md}
              color={theme.colors.icon}
              weight="bold"
            />
          </IconButton>
        </View>
      }
    />
  );
}
