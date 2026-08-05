import { View } from "react-native";
import { router } from "expo-router";

import {
  AppText,
  Button,
  Card,
  Divider,
  Screen,
  ScreenHeader,
  SettingGroup,
} from "@/components/ui";
import { contributorsCopy } from "@/placeholders/misc";
import { contributors } from "@/placeholders/settings";
import { useThemedStyles } from "@/theme";
import { ContributorRow } from "../components/ContributorRow";
import { createStyles } from "./ContributorsScreen.styles";

/** Contributors page. */
export function ContributorsScreen() {
  const styles = useThemedStyles(createStyles);

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <ScreenHeader title="Contributors" onBack={() => router.back()} />

      <AppText variant="body" color="textSecondary">
        {contributorsCopy.intro}
      </AppText>

      <SettingGroup title={contributorsCopy.listTitle}>
        {contributors.map((contributor, index) => (
          <View key={contributor.id}>
            {index > 0 ? <Divider inset /> : null}
            <ContributorRow contributor={contributor} />
          </View>
        ))}
      </SettingGroup>

      <Card variant="outline" radiusKey="lg" style={styles.footerCard}>
        <AppText variant="title">{contributorsCopy.footerTitle}</AppText>
        <AppText variant="caption" color="textSecondary">
          {contributorsCopy.footerBody}
        </AppText>
        <Button
          label={contributorsCopy.footerActionLabel}
          variant="outline"
          size="sm"
          fullWidth
        />
      </Card>
    </Screen>
  );
}
