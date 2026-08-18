import { Divider, SettingGroup } from "@/components/ui";

import { PreferenceOptionRow } from "./PreferenceRows";

/** Language, date presentation and week start. */
export function LocalizationSection() {
  return (
    <SettingGroup title="Localization">
      <PreferenceOptionRow preference="language" title="Language" />
      <Divider />
      <PreferenceOptionRow preference="firstDayOfWeek" title="First day of week" />
      <Divider />
      <PreferenceOptionRow preference="dateFormat" title="Date format" />
    </SettingGroup>
  );
}
