import { IconTile, ListRow } from "@/components/ui";
import type { Category } from "@/models";

type CategoryListRowProps = {
  category: Category;
  onPress?: () => void;
};

/** One category row: icon, name and usage caption. */
export function CategoryListRow({ category, onPress }: CategoryListRowProps) {
  return (
    <ListRow
      title={category.name}
      subtitle={category.usageLabel}
      left={<IconTile name={category.icon} size="sm" variant="surface" />}
      showChevron
      onPress={onPress}
    />
  );
}
