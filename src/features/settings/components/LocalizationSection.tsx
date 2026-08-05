import { Divider, SettingGroup } from "@/components/ui";

import { PreferenceOptionRow } from "./PreferenceRows";

/** Date presentation and week start. */
export function LocalizationSection() {
  return (
    <SettingGroup title="Localization">
      <PreferenceOptionRow preference="dateFormat" title="Date format" />
      <Divider inset />
      <PreferenceOptionRow preference="firstDayOfWeek" title="First day of week" />
    </SettingGroup>
  );
}
