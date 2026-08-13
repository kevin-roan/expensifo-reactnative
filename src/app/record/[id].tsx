import { useLocalSearchParams } from "expo-router";

import { RecordEditorScreen } from "@/features/record";

/**
 * One route, three things: a record by id; the recurring pattern itself when
 * the recurring screen passes `patternId`; or — when the records list adds
 * `readOnly` and `occurrence` — the read-only view of a PROJECTED future
 * occurrence, which has no row of its own and is shown from its pattern.
 */
export default function EditRecordRoute() {
  const { id, patternId, readOnly, occurrence } = useLocalSearchParams<{
    id: string;
    patternId?: string;
    readOnly?: string;
    occurrence?: string;
  }>();
  const isPattern = typeof patternId === "string" && patternId.length > 0;
  const isReadOnly = readOnly === "1";
  const occurrenceMillis = occurrence === undefined ? Number.NaN : Number(occurrence);

  return (
    <RecordEditorScreen
      mode={isPattern ? "pattern" : "edit"}
      recordId={isPattern ? undefined : id}
      patternId={isPattern ? patternId : undefined}
      readOnly={isReadOnly}
      occurrenceMillis={Number.isFinite(occurrenceMillis) ? occurrenceMillis : undefined}
    />
  );
}
