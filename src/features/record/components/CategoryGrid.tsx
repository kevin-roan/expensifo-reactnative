import { Pressable, View } from "react-native";

import { AppText, IconTile } from "@/components/ui";
import type { Category } from "@/models";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./CategoryGrid.styles";
import { createStyles as createItemStyles } from "./CategoryGridItem.styles";

type CategoryGridProps = {
  categories: Category[];
  selectedId: string;
  onSelectCategory: () => void;
};

/** 4-column category grid of the add-record flow. */
export function CategoryGrid({
  categories,
  selectedId,
  onSelectCategory,
}: CategoryGridProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const itemStyles = useThemedStyles(createItemStyles);

  return (
    <View style={styles.grid}>
      {categories.map((category) => (
        <Pressable
          key={category.id}
          onPress={onSelectCategory}
          style={({ pressed }) => [
            itemStyles.cell,
            pressed && { opacity: theme.opacity.pressed },
          ]}
        >
          <IconTile
            name={category.icon}
            size="lg"
            shape="squircle"
            variant={category.id === selectedId ? "inverse" : "surface"}
          />
          <AppText
            variant="caption"
            color={category.id === selectedId ? "text" : "textSecondary"}
            align="center"
            numberOfLines={1}
          >
            {category.name}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}
