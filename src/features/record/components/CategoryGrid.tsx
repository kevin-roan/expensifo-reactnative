import { Pressable, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { AppText, IconTile } from "@/components/ui";
import type { Category } from "@/db/repositories/categories";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./CategoryGrid.styles";
import { createStyles as createItemStyles } from "./CategoryGridItem.styles";

type CategoryGridProps = {
  categories: Category[];
  /** The category the record currently carries, keyed by name. */
  selectedName?: string | null;
  onSelectCategory: (category: Category) => void;
};

/** 4-column category grid of the add-record flow. */
export function CategoryGrid({
  categories,
  selectedName = null,
  onSelectCategory,
}: CategoryGridProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const itemStyles = useThemedStyles(createItemStyles);

  return (
    <View style={styles.grid}>
      {categories.map((category, index) => {
        const selected = category.name === selectedName;
        return (
          <Animated.View
            key={`${category.kind}-${category.name}`}
            entering={FadeIn.duration(theme.durations.base).delay(
              theme.motion.staggerDelay(index),
            )}
            style={itemStyles.cell}
          >
            <Pressable
              onPress={() => onSelectCategory(category)}
              style={({ pressed }) => [
                itemStyles.cellContent,
                pressed && itemStyles.pressed,
              ]}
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
                numberOfLines={2}
                ellipsizeMode="tail"
                style={itemStyles.label}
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
