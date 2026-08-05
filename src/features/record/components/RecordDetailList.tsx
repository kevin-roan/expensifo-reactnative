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
import { TagsSection } from "./TagsSection";
import { TitleField } from "./TitleField";
import { WalletTransferRow } from "./WalletTransferRow";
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
  const { draft, patch, wallets } = editor;

  const toggleTag = (tag: string) =>
    patch({
      tags: draft.tags.includes(tag)
        ? draft.tags.filter((current) => current !== tag)
        : [...draft.tags, tag],
    });

  const showRecurrence = editor.canEditRecurrence || draft.period !== null;

  return (
    <View style={styles.container}>
      <TitleField
        value={draft.title}
        category={draft.category}
        onChange={(title) => patch({ title })}
      />

      <SettingGroup>
        <RecordDetailRow
          icon={view.categoryIcon}
          label={editorCopy.categoryLabel}
          value={view.categoryLabel}
          onPress={onOpenCategoryPicker}
        />
        <Divider />
        <WalletTransferRow
          sourceLabel={view.walletLabel}
          destinationLabel={view.destinationLabel}
          showTransfer={wallets.canTransfer}
          hasDestination={wallets.destination !== null}
          onPressSource={() => sheets.open("wallet")}
          onPressDestination={() => sheets.open("destination")}
        />
        <Divider />
        <DateTimeRow
          dateLabel={view.dateLabel}
          timeLabel={view.timeLabel}
          hasTime={view.hasTime}
          onPressDate={() => sheets.open("date")}
          onPressTime={() => sheets.open("time")}
          onClearTime={() => patch({ hasTime: false })}
        />
        {showRecurrence ? (
          <>
            <Divider />
            <RecurrenceRows
              periodLabel={view.periodLabel}
              endDateLabel={view.endDateLabel}
              hasPeriod={draft.period !== null}
              hasEndDate={view.hasEndDate}
              editable={editor.canEditRecurrence}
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
      </SettingGroup>

      <TagsSection
        tags={draft.tags}
        suggested={editor.suggestedTags}
        onToggle={toggleTag}
        onOpenPicker={() => sheets.open("tags")}
      />

      <TextField
        label={editorCopy.noteLabel}
        placeholder={editorCopy.notePlaceholder}
        value={draft.note}
        onChangeText={(note) => patch({ note })}
        multiline
        style={styles.note}
      />
    </View>
  );
}
