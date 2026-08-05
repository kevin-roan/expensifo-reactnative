import { View } from "react-native";
import { router } from "expo-router";

import { AppText, Divider, Screen, ScreenHeader, SettingGroup } from "@/components/ui";
import { useThemedStyles } from "@/theme";
import { ContributorRow, type ContributorEntry } from "../components/ContributorRow";
import { createStyles } from "./ContributorsScreen.styles";

/**
 * Placeholder roster. This build ships no contributor data — the entries below
 * exist only so the layout can be seen.
 */
const SECTIONS: readonly { title: string; entries: readonly ContributorEntry[] }[] = [
  {
    title: "Maintainer",
    entries: [
      { id: "m1", name: "REDACTED", initials: "—", handle: "redacted", role: "Maintainer" },
    ],
  },
  {
    title: "Code Contributors",
    entries: [
      { id: "c1", name: "REDACTED", initials: "—", handle: "redacted", role: "Contributor" },
      { id: "c2", name: "REDACTED", initials: "—", handle: "redacted", role: "Contributor" },
      { id: "c3", name: "REDACTED", initials: "—", handle: "redacted", role: "Contributor" },
    ],
  },
  {
    title: "Translators",
    entries: [
      { id: "t1", name: "REDACTED", initials: "—", handle: "redacted", role: "Translator" },
      { id: "t2", name: "REDACTED", initials: "—", handle: "redacted", role: "Translator" },
    ],
  },
];

/** Contributors page: maintainer, code contributors and translators. */
export function ContributorsScreen() {
  const styles = useThemedStyles(createStyles);

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <ScreenHeader title="Contributors" onBack={() => router.back()} />

      <AppText variant="body" color="textSecondary" align="center">
        This app is built by volunteers. Thank you.
      </AppText>

      {SECTIONS.map((section) => (
        <SettingGroup key={section.title} title={section.title}>
          {section.entries.map((entry, index) => (
            <View key={entry.id}>
              {index > 0 ? <Divider inset /> : null}
              <ContributorRow contributor={entry} index={index} />
            </View>
          ))}
        </SettingGroup>
      ))}

      <AppText variant="caption" color="textTertiary" align="center">
        This list is a placeholder — no contributor details are stored in this build.
      </AppText>
    </Screen>
  );
}
