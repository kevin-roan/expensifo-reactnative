import { Divider, SettingGroup } from "@/components/ui";

import { PreferenceOptionRow, PreferenceToggleRow } from "./PreferenceRows";
import { ThemeColorRow } from "./ThemeColorRow";

/** Theme skin, style, font and motion choices, then the presentation switches. */
export function AppearanceSection() {
  return (
    <SettingGroup title="Appearance">
      <ThemeColorRow />
      <Divider />
      <PreferenceOptionRow preference="themeMode" title="Theme style" />
      <Divider />
      <PreferenceOptionRow preference="appFont" title="Font" />
      <Divider />
      <PreferenceOptionRow preference="animationLevel" title="Animations" />
      <Divider />
      <PreferenceToggleRow
        preference="colorizeAmounts"
        title="Colorize income and expenses"
        subtitle="Set income and expense amounts apart in lists"
      />
      <Divider />
      <PreferenceToggleRow
        preference="simplifyHomeAppBar"
        title="Remove the homepage image"
        subtitle="Switch to a simplified app bar without the image"
      />
    </SettingGroup>
  );
}
