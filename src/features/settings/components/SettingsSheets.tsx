import { ArrowCounterClockwise } from "phosphor-react-native";

import { ActionSheet, ConfirmSheet } from "@/components/ui";

import type { useSettingsFlows } from "../hooks/useSettingsFlows";

type SettingsSheetsProps = {
  flows: ReturnType<typeof useSettingsFlows>;
};

/** The sheets the settings root can raise: restore picker, delete confirm, result. */
export function SettingsSheets({ flows }: SettingsSheetsProps) {
  return (
    <>
      <ActionSheet
        visible={flows.dialog === "restorePick"}
        title="Restore Backup"
        message="Choose the backup to restore. Restoring merges it into your current data."
        onClose={flows.close}
        actions={flows.entries.map((entry) => ({
          key: String(entry.id),
          label: entry.name,
          description: `${entry.createdAtLabel} · ${entry.sizeLabel}`,
          icon: ArrowCounterClockwise,
          onPress: () => flows.restore(entry),
        }))}
      />

      <ConfirmSheet
        visible={flows.dialog === "deleteConfirm"}
        title="Critical action"
        body="Do you really want to delete all the data?"
        cancelLabel="No"
        confirmLabel="Yes"
        destructive
        onCancel={flows.close}
        onConfirm={flows.confirmDelete}
      />

      <ConfirmSheet
        visible={flows.result !== null}
        title={flows.result?.title ?? ""}
        body={flows.result?.body ?? ""}
        confirmLabel="OK"
        onConfirm={flows.dismissResult}
        onCancel={flows.dismissResult}
      />
    </>
  );
}
