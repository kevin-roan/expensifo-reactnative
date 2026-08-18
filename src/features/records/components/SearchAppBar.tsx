import { View } from "react-native";
import {
  ArrowLeft,
  CalendarBlank,
  ChartPieSlice,
  DotsThreeVertical,
  FunnelSimple,
} from "phosphor-react-native";

import { AppText, IconButton, SearchBar } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./SearchAppBar.styles";

type SearchAppBarProps = {
  title: string;
  query: string;
  onQueryChange: (value: string) => void;
  onBack: () => void;
  onPeriodPress: () => void;
  onStatisticsPress: () => void;
  onFilterPress: () => void;
  /** The overflow menu — the same one the default bar carries. */
  onMenuPress: () => void;
  /** Puts the badge on the filter button. */
  hasActiveFilters: boolean;
};

/** The app bar while searching: back, period title, the field and the filters. */
export function SearchAppBar({
  title,
  query,
  onQueryChange,
  onBack,
  onPeriodPress,
  onStatisticsPress,
  onFilterPress,
  onMenuPress,
  hasActiveFilters,
}: SearchAppBarProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.bar}>
      <View style={styles.topRow}>
        <IconButton variant="plain" onPress={onBack}>
          <ArrowLeft size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
        </IconButton>
        <AppText variant="h3" numberOfLines={1} style={styles.title}>
          {title}
        </AppText>
        <IconButton variant="surface" onPress={onPeriodPress}>
          <CalendarBlank size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
        </IconButton>
        <IconButton variant="surface" onPress={onStatisticsPress}>
          <ChartPieSlice size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
        </IconButton>
        <IconButton variant="plain" onPress={onMenuPress}>
          <DotsThreeVertical size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
        </IconButton>
      </View>

      <View style={styles.searchRow}>
        <SearchBar
          value={query}
          onChangeText={onQueryChange}
          onClear={() => onQueryChange("")}
          placeholder="Search records"
          style={styles.field}
        />
        <View style={styles.filter}>
          <IconButton variant="surface" onPress={onFilterPress}>
            <FunnelSimple size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
          </IconButton>
          {hasActiveFilters ? <View style={styles.dot} /> : null}
        </View>
      </View>
    </View>
  );
}
