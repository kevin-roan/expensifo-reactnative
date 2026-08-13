import { editorCopy } from "../copy";
import type { EditorSheets } from "../hooks/useEditorSheets";
import type { RecordEditor } from "../hooks/useRecordEditor";
import { CustomIntervalSheet } from "./CustomIntervalSheet";
import { DateSheet } from "./DateSheet";
import { RecurrenceSheet } from "./RecurrenceSheet";
import { TagPickerSheet } from "./TagPickerSheet";
import { TimeSheet } from "./TimeSheet";

type EditorSheetHostProps = {
  editor: RecordEditor;
  sheets: EditorSheets;
};

/** Every overlay the editor can raise, wired to the draft. */
export function EditorSheetHost({ editor, sheets }: EditorSheetHostProps) {
  const { draft, patch } = editor;
  const { close, isOpen, open } = sheets;

  const toggleTag = (tag: string) =>
    patch({
      tags: draft.tags.includes(tag)
        ? draft.tags.filter((current) => current !== tag)
        : [...draft.tags, tag],
    });

  return (
    <>
      <DateSheet
        visible={isOpen("date")}
        title={editorCopy.dateSheetTitle}
        value={draft.date ?? null}
        onSelect={(day) => {
          // Picking a date resets the record to a bare day — the reference
          // drops the time of day along with it.
          patch({
            date: new Date(day.getFullYear(), day.getMonth(), day.getDate()),
            hasTime: false,
          });
          close();
        }}
        onClose={close}
      />

      <TimeSheet
        visible={isOpen("time")}
        value={draft.date ?? new Date()}
        onSelect={(hour, minute) => {
          const day = draft.date;
          patch({
            date: new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute),
            hasTime: true,
          });
          close();
        }}
        onClose={close}
      />

      <DateSheet
        visible={isOpen("endDate")}
        title={editorCopy.endDateLabel}
        value={draft.endDate}
        onSelect={(day) => {
          patch({ endDate: day });
          close();
        }}
        onClose={close}
      />

      <TagPickerSheet
        visible={isOpen("tags")}
        selected={draft.tags}
        onToggle={toggleTag}
        onClose={close}
      />

      <RecurrenceSheet
        visible={isOpen("period")}
        selected={draft.period}
        onSelect={(period) => {
          // "Custom" only commits once the interval itself is confirmed.
          if (period === "custom") {
            open("custom");
            return;
          }
          patch({ period, customIntervalValue: null, customIntervalUnit: null });
          close();
        }}
        onClose={close}
      />

      <CustomIntervalSheet
        visible={isOpen("custom")}
        value={draft.customIntervalValue}
        unit={draft.customIntervalUnit}
        onConfirm={(value, unit) => {
          patch({
            period: "custom",
            customIntervalValue: value,
            customIntervalUnit: unit,
          });
          close();
        }}
        onClose={close}
      />
    </>
  );
}
