import { View } from "react-native";
import { router } from "expo-router";

import {
  AppText,
  Button,
  Divider,
  Screen,
  ScreenHeader,
  SettingGroup,
  SettingToggleRow,
  TextField,
} from "@/components/ui";
import { feedbackCopy } from "@/placeholders/misc";
import { feedbackTopics } from "@/placeholders/settings";
import { useThemedStyles } from "@/theme";
import { LinkRow } from "../components/LinkRow";
import { TopicChipRow } from "../components/TopicChipRow";
import { createStyles } from "./FeedbackScreen.styles";

/** Support page: message form plus the other ways to reach the project. */
export function FeedbackScreen() {
  const styles = useThemedStyles(createStyles);
  const links = feedbackCopy.links;

  return (
    <Screen
      scroll
      contentContainerStyle={styles.content}
      footer={
        <View style={styles.footer}>
          <Button
            label={feedbackCopy.submitLabel}
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => router.back()}
          />
        </View>
      }
    >
      <ScreenHeader title="Support" onBack={() => router.back()} />

      <View style={styles.block}>
        <AppText variant="body" color="textSecondary">
          {feedbackCopy.intro}
        </AppText>
        <AppText variant="overline" color="textTertiary">
          {feedbackCopy.topicsLabel}
        </AppText>
        <TopicChipRow topics={feedbackTopics} selectedKey={feedbackTopics[0].key} />
      </View>

      <View style={styles.form}>
        <TextField
          label={feedbackCopy.messageLabel}
          placeholder={feedbackCopy.messagePlaceholder}
          multiline
          numberOfLines={6}
          style={styles.messageInput}
        />
        <TextField
          label={feedbackCopy.emailLabel}
          placeholder={feedbackCopy.emailPlaceholder}
          autoCapitalize="none"
          keyboardType="email-address"
        />
      </View>

      <SettingGroup>
        <SettingToggleRow
          title={feedbackCopy.diagnosticsRow.title}
          subtitle={feedbackCopy.diagnosticsRow.subtitle}
          value
        />
      </SettingGroup>

      <SettingGroup title={feedbackCopy.linksTitle}>
        <LinkRow label={links.github.label} value={links.github.value} />
        <Divider />
        <LinkRow label={links.rate.label} value={links.rate.value} />
        <Divider />
        <LinkRow label={links.community.label} value={links.community.value} />
      </SettingGroup>
    </Screen>
  );
}
