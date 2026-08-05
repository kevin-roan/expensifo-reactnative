import { useLocalSearchParams } from "expo-router";

import type { CategoryKind } from "@/db/enums";
import { EditCategoryScreen } from "@/features/categories";

export default function EditCategoryRoute() {
  const { name, kind } = useLocalSearchParams<{ name?: string; kind?: string }>();
  const categoryKind: CategoryKind = kind === "income" ? "income" : "expense";

  return <EditCategoryScreen categoryName={name} kind={categoryKind} />;
}
