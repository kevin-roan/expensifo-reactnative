import { ScrollView, View } from "react-native";
import { router } from "expo-router";
import Constants from "expo-constants";
import { EnvelopeSimple, Lifebuoy, Star } from "phosphor-react-native";

import { AppText, Screen, ScreenHeader } from "@/components/ui";
import { useThemedStyles } from "@/theme";
import { SupportCard } from "../components/SupportCard";
import { createStyles } from "./FeedbackScreen.styles";

const SUPPORT_OPTIONS = [
  {
    key: "support",
    icon: Lifebuoy,
    title: "Support & Contribute",
    subtitle: "The support page lists the ways to help the project",
  },
  {
    key: "email",
    icon: EnvelopeSimple,
    title: "Send an Email",
    subtitle: "Write to us directly — every message is read",
  },
  {
    key: "rate",
    icon: Star,
    title: "Rate the app",
    subtitle: "Leave a review on the store you installed from",
  },
] as const;

/** Support page: three support options plus the version footer. */
export function FeedbackScreen() {
  const styles = useThemedStyles(createStyles);
  const version = Constants.expoConfig?.version ?? "—";

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader title="Support" onBack={() => router.back()} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.intro}>
          <AppText variant="h3" align="center">
            Support the project
          </AppText>
          <AppText variant="body" color="textSecondary" align="center">
            Choose how you would like to get in touch or support the project.
          </AppText>
        </View>

        <View style={styles.cards}>
          {SUPPORT_OPTIONS.map((option, index) => (
            <SupportCard
              key={option.key}
              icon={option.icon}
              title={option.title}
              subtitle={option.subtitle}
              index={index}
            />
          ))}
        </View>

        <AppText variant="caption" color="textTertiary" align="center">
          {`Version ${version}`}
        </AppText>
      </ScrollView>
    </Screen>
  );
}
