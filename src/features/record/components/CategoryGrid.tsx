import { Pressable, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { AppText, IconTile } from "@/components/ui";
import type { Category } from "@/db/repositories/categories";
import { useIconGridMetrics } from "@/hooks/useIconGridMetrics";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./CategoryGrid.styles";

type CategoryGridProps = {
  categories: Category[];
  /** The category the record currently carries, keyed by name. */
  selectedName?: string | null;
  onSelectCategory: (category: Category) => void;
};

/** Columns in the add-record grid; each cell carries a tile over its name. */
const COLUMNS = 4;
/** Lines reserved for the label, so a long name never changes a row's height. */
const LABEL_LINES = 2;

/** 4-column category grid of the add-record flow. */
export function CategoryGrid({
  categories,
  selectedName = null,
  onSelectCategory,
}: CategoryGridProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  // Measured cells, not a percentage basis: a part-filled last row then lines
  // its tiles up with the columns above instead of stretching to fill.
  const metrics = useIconGridMetrics(COLUMNS, "lg", LABEL_LINES);

  return (
    <View style={[styles.grid, { gap: metrics.gap }]}>
      {categories.map((category, index) => {
        const selected = category.name === selectedName;
        return (
          <Animated.View
            key={`${category.kind}-${category.name}`}
            entering={FadeIn.duration(theme.durations.base).delay(
              theme.motion.staggerDelay(index),
            )}
            style={{ width: metrics.cellWidth, height: metrics.cellHeight }}
          >
            <Pressable
              onPress={() => onSelectCategory(category)}
              style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
            >
              <IconTile
                name={category.icon}
                size="lg"
                shape="squircle"
                variant={selected ? "inverse" : "surface"}
              />
              <AppText
                variant="caption"
                color={selected ? "text" : "textSecondary"}
                align="center"
                numberOfLines={LABEL_LINES}
                ellipsizeMode="tail"
              >
                {category.name}
              </AppText>
            </Pressable>
          </Animated.View>
        );
      })}
    </View>
  );
}
