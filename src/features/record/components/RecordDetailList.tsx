import { View } from "react-native";

import { Divider, SettingGroup, TextField } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { editorCopy } from "../copy";
import type { EditorSheets } from "../hooks/useEditorSheets";
import type { EditorView } from "../hooks/useEditorView";
import type { RecordEditor } from "../hooks/useRecordEditor";
import { DateTimeRow } from "./DateTimeRow";
import { RecordDetailRow } from "./RecordDetailRow";
import { RecurrenceRows } from "./RecurrenceRows";
import { TagSuggestions, TagsRow } from "./TagsSection";
import { TitleField } from "./TitleField";
import { createStyles } from "./RecordDetailList.styles";

type RecordDetailListProps = {
  editor: RecordEditor;
  view: EditorView;
  sheets: EditorSheets;
  onOpenCategoryPicker: () => void;
};

/** Every field of a record below the amount. */
export function RecordDetailList({
  editor,
  view,
  sheets,
  onOpenCategoryPicker,
}: RecordDetailListProps) {
  const styles = useThemedStyles(createStyles);
  const { draft, patch, readOnly } = editor;

  const toggleTag = (tag: string) =>
    patch({
      tags: draft.tags.includes(tag)
        ? draft.tags.filter((current) => current !== tag)
        : [...draft.tags, tag],
    });

  const showRecurrence = editor.canEditRecurrence || draft.period !== null;
  // The reference drops the note field entirely from an empty read-only view.
  const showNote = !readOnly || draft.note.trim().length > 0;

  return (
    <View style={styles.container}>
      <TitleField
        value={draft.title}
        category={draft.category}
        editable={!readOnly}
        onChange={(title) => patch({ title })}
      />

      <SettingGroup>
        <RecordDetailRow
          icon={view.categoryIcon}
          label={editorCopy.categoryLabel}
          value={view.categoryLabel}
          empty={draft.category === null}
          onPress={readOnly ? undefined : onOpenCategoryPicker}
        />
        {/* Every row in this group leads with the same 36pt tile, so the rules
            between them start where the labels do. */}
        <Divider inset />
        <DateTimeRow
          dateLabel={view.dateLabel}
          timeLabel={view.timeLabel}
          hasTime={view.hasTime}
          editable={!readOnly}
          onPressDate={() => sheets.open("date")}
          onPressTime={() => sheets.open("time")}
          onClearTime={() => patch({ hasTime: false })}
        />
        {showRecurrence ? (
          <>
            <Divider inset />
            <RecurrenceRows
              periodLabel={view.periodLabel}
              endDateLabel={view.endDateLabel}
              hasPeriod={draft.period !== null}
              hasEndDate={view.hasEndDate}
              editable={editor.canEditRecurrence}
              showEndDate={!readOnly || view.hasEndDate}
              onPressPeriod={() => sheets.open("period")}
              onClearPeriod={() =>
                patch({
                  period: null,
                  customIntervalValue: null,
                  customIntervalUnit: null,
                  endDate: null,
                })
              }
              onPressEndDate={() => sheets.open("endDate")}
              onClearEndDate={() => patch({ endDate: null })}
            />
          </>
        ) : null}
        <Divider inset />
        <TagsRow
          tags={draft.tags}
          editable={!readOnly}
          onToggle={toggleTag}
          onOpenPicker={() => sheets.open("tags")}
        />
      </SettingGroup>

      {!readOnly && editor.suggestedTags.length > 0 ? (
        <TagSuggestions suggested={editor.suggestedTags} onToggle={toggleTag} />
      ) : null}

      {showNote ? (
        <TextField
          label={editorCopy.noteLabel}
          placeholder={editorCopy.notePlaceholder}
          value={draft.note}
          onChangeText={(note) => patch({ note })}
          editable={!readOnly}
          multiline
          style={styles.note}
        />
      ) : null}
    </View>
  );
}
