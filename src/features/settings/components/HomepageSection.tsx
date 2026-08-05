import { Divider, SettingGroup } from "@/components/ui";

import { PreferenceOptionRow, PreferenceToggleRow } from "./PreferenceRows";

/** What the records tab shows, and how much of each record. */
export function HomepageSection() {
  return (
    <SettingGroup title="Homepage settings">
      <PreferenceOptionRow
        preference="homepageTimeInterval"
        title="Homepage time interval"
      />
      <Divider inset />
      <PreferenceOptionRow
        preference="homepageMonthStartDay"
        title="Custom starting day of the month"
      />
      <Divider inset />
      <PreferenceOptionRow
        preference="overviewWidgetInterval"
        title="What should the overview widget summarize?"
      />
      <Divider inset />
      <PreferenceOptionRow
        preference="recordNoteVisibleRows"
        title="Show records' notes on the homepage"
      />
      <Divider inset />
      <PreferenceToggleRow
        preference="visualiseTagsInMainPage"
        title="Visualise tags in the main page"
        subtitle="Show or hide tags in the record list"
      />
      <Divider inset />
      <PreferenceToggleRow
        preference="showWalletInRecordList"
        title="Visualise wallet name in the main page"
        subtitle="Show or hide the wallet name in the record list"
      />
      <Divider inset />
      <PreferenceToggleRow
        preference="showFutureRecords"
        title="Show future recurrent records"
        subtitle="Upcoming recurrent records are generated and counted in statistics"
      />
    </SettingGroup>
  );
}
