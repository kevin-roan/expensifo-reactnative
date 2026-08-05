import { useLocalSearchParams } from "expo-router";

import { RecordEditorScreen } from "@/features/record";

export default function NewRecordRoute() {
  const { categoryName, categoryKind } = useLocalSearchParams<{
    categoryName?: string;
    categoryKind?: string;
  }>();

  return (
    <RecordEditorScreen
      mode="create"
      categoryName={categoryName}
      categoryKind={categoryKind === "income" || categoryKind === "expense" ? categoryKind : undefined}
    />
  );
}
