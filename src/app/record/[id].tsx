import { useLocalSearchParams } from "expo-router";

import { RecordEditorScreen } from "@/features/record";

export default function EditRecordRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <RecordEditorScreen mode="edit" recordId={id} />;
}
