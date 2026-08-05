import { useLocalSearchParams } from "expo-router";

import { EditCategoryScreen } from "@/features/categories";

export default function EditCategoryRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();

  return <EditCategoryScreen categoryId={id} />;
}
