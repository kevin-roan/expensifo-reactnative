import { useLocalSearchParams } from "expo-router";

import { RecordEditorScreen } from "@/features/record";

/**
 * One route, two things: a record by id, or — when the recurring screen passes
 * `patternId` — the recurring pattern itself.
 */
export default function EditRecordRoute() {
  const { id, patternId } = useLocalSearchParams<{ id: string; patternId?: string }>();
  const isPattern = typeof patternId === "string" && patternId.length > 0;

  return (
    <RecordEditorScreen
      mode={isPattern ? "pattern" : "edit"}
      recordId={isPattern ? undefined : id}
      patternId={isPattern ? patternId : undefined}
    />
  );
}
