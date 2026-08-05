import { Divider, SettingGroup } from "@/components/ui";

import { PreferenceOptionRow, PreferenceToggleRow } from "./PreferenceRows";

/** Amount entry behaviour. */
export function AdditionalSection() {
  return (
    <SettingGroup title="Additional settings">
      <PreferenceOptionRow
        preference="amountInputKeyboardType"
        title="Amount input keyboard type"
      />
      <Divider inset />
      <PreferenceToggleRow
        preference="restoreAmountOnDelete"
        title="Restore wallet amount on record deletion"
        subtitle="Deleting a record adds its amount back to the wallet balance"
      />
      <Divider inset />
      <PreferenceToggleRow
        preference="recordNameSuggestions"
        title="Enable record's name suggestions"
        subtitle="Suggest previously used names while typing a record's name"
      />
    </SettingGroup>
  );
}
