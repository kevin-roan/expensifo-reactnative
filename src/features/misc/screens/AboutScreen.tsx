import { View } from "react-native";
import { router } from "expo-router";

import { AppText, Divider, Screen, ScreenHeader, SettingGroup } from "@/components/ui";
import { aboutCopy } from "@/placeholders/misc";
import { appInfo } from "@/placeholders/settings";
import { useThemedStyles } from "@/theme";
import { AppIdentityCard } from "../components/AppIdentityCard";
import { LinkRow } from "../components/LinkRow";
import { createStyles } from "./AboutScreen.styles";

/** Info page: app identity, privacy policy and credits. */
export function AboutScreen() {
  const styles = useThemedStyles(createStyles);
  const links = aboutCopy.links;

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <ScreenHeader centered title="Info" onBack={() => router.back()} />

      <AppIdentityCard
        appName={aboutCopy.appName}
        tagline={aboutCopy.tagline}
        versionLabel={appInfo.versionLabel}
        licenseLabel={appInfo.licenseLabel}
      />

      <SettingGroup title={aboutCopy.linksTitle}>
        <LinkRow label={links.website.label} value={appInfo.websiteLabel} />
        <Divider />
        <LinkRow label={links.privacy.label} value={links.privacy.value} />
        <Divider />
        <LinkRow label={links.licenses.label} value={links.licenses.value} />
        <Divider />
        <LinkRow
          label={aboutCopy.contributorsLabel}
          onPress={() => router.push("/settings/contributors")}
        />
        <Divider />
        <LinkRow label={links.source.label} value={links.source.value} />
      </SettingGroup>

      <View style={styles.footer}>
        <AppText variant="caption" color="textTertiary" align="center">
          {aboutCopy.footer}
        </AppText>
      </View>
    </Screen>
  );
}
