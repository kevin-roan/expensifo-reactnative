import { editorCopy } from "../copy";
import type { EditorSheets } from "../hooks/useEditorSheets";
import type { RecordEditor } from "../hooks/useRecordEditor";
import { withDayOf } from "./calendar";
import { CustomIntervalSheet } from "./CustomIntervalSheet";
import { DateSheet } from "./DateSheet";
import { RecurrenceSheet } from "./RecurrenceSheet";
import { TagPickerSheet } from "./TagPickerSheet";
import { TimeSheet } from "./TimeSheet";
import { WalletPickerSheet } from "./WalletPickerSheet";

type EditorSheetHostProps = {
  editor: RecordEditor;
  sheets: EditorSheets;
};

/** Every overlay the editor can raise, wired to the draft. */
export function EditorSheetHost({ editor, sheets }: EditorSheetHostProps) {
  const { draft, patch, wallets } = editor;
  const { close, isOpen, open } = sheets;

  const toggleTag = (tag: string) =>
    patch({
      tags: draft.tags.includes(tag)
        ? draft.tags.filter((current) => current !== tag)
        : [...draft.tags, tag],
    });

  return (
    <>
      <WalletPickerSheet
        visible={isOpen("wallet")}
        title={editorCopy.walletSheetTitle}
        wallets={wallets.wallets}
        selectedId={draft.walletId ?? null}
        onSelect={(walletId) => {
          patch({
            walletId,
            // A wallet can never be both ends of the same transfer.
            destinationWalletId:
              draft.destinationWalletId === walletId ? null : draft.destinationWalletId,
          });
          close();
        }}
        onClose={close}
      />

      <WalletPickerSheet
        visible={isOpen("destination")}
        title={editorCopy.destinationSheetTitle}
        wallets={wallets.wallets}
        selectedId={draft.destinationWalletId ?? null}
        excludeId={draft.walletId ?? null}
        allowNone
        onSelect={(destinationWalletId) => {
          patch({ destinationWalletId });
          close();
        }}
        onClose={close}
      />

      <DateSheet
        visible={isOpen("date")}
        title={editorCopy.dateSheetTitle}
        value={draft.date ?? null}
        onSelect={(day) => {
          patch({ date: withDayOf(draft.date, day) });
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
