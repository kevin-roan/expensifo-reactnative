import { Divider, SettingGroup } from "@/components/ui";

import { PreferenceOptionRow, PreferenceToggleRow } from "./PreferenceRows";

/** Theme style and the two presentation switches. */
export function AppearanceSection() {
  return (
    <SettingGroup title="Appearance">
      <PreferenceOptionRow preference="themeMode" title="Theme style" />
      <Divider inset />
      <PreferenceToggleRow
        preference="colorizeAmounts"
        title="Colorize income and expenses"
        subtitle="Set income and expense amounts apart in lists"
      />
      <Divider inset />
      <PreferenceToggleRow
        preference="simplifyHomeAppBar"
        title="Remove the homepage image"
        subtitle="Switch to a simplified app bar without the image"
      />
    </SettingGroup>
  );
}
