import { SettingGroup } from "@/components/ui";

import { PreferenceOptionRow } from "./PreferenceRows";

/**
 * Pie chart shape on the statistics tab. The reference's "use category colours"
 * toggle has no meaning here — a category carries no colour of its own in this
 * app, so slices are told apart by their place on the theme's series ramp and
 * the setting would control nothing.
 */
export function StatisticsSection() {
  return (
    <SettingGroup title="Statistics">
      <PreferenceOptionRow
        preference="statisticsPieChartCategoryCount"
        title="Number of categories/tags in the pie chart"
      />
    </SettingGroup>
  );
}
