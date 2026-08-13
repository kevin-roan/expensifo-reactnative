import { Linking, ScrollView, View } from "react-native";
import { router } from "expo-router";
import Constants from "expo-constants";
import { EnvelopeSimple, Lifebuoy, Star } from "phosphor-react-native";

import { AppText, EmptyState, Screen, ScreenHeader } from "@/components/ui";
import { hasSupportLinks, supportLinks } from "@/config/support";
import { useThemedStyles } from "@/theme";
import { SupportCard } from "../components/SupportCard";
import { createStyles } from "./FeedbackScreen.styles";

const open = (url: string) => {
  void Linking.openURL(url).catch(() => undefined);
};

/** Support page: whichever support options are configured, plus the version. */
export function FeedbackScreen() {
  const styles = useThemedStyles(createStyles);
  const version = Constants.expoConfig?.version ?? "—";
  const { supportUrl, email, storeUrl } = supportLinks;
  const configured = hasSupportLinks(supportLinks);

  const openEmail = () => {
    if (email === null) return;
    const subject = encodeURIComponent("App feedback");
    const body = encodeURIComponent(`The app is ..., because ...\n\nversion ${version}`);
    open(`mailto:${email}?subject=${subject}&body=${body}`);
  };

  // Only what has somewhere to go is offered — a card that opens nothing is
  // worse than an absent one.
  const cards = [
    supportUrl === null
      ? null
      : {
          key: "support",
          icon: Lifebuoy,
          title: "Support & Contribute",
          subtitle: "Visit our support page with ways to contribute",
          onPress: () => open(supportUrl),
        },
    email === null
      ? null
      : {
          key: "email",
          icon: EnvelopeSimple,
          title: "Send an Email",
          subtitle: "Write us directly — we read every message",
          onPress: openEmail,
        },
    storeUrl === null
      ? null
      : {
          key: "store",
          icon: Star,
          title: "Rate the app",
          subtitle: "Enjoying the app? Leave a review on the store",
          onPress: () => open(storeUrl),
        },
  ].filter((card) => card !== null);

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader title="Support" onBack={() => router.back()} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {configured ? (
          <>
            <View style={styles.intro}>
              <AppText variant="h3" align="center">
                Support the project
              </AppText>
              <AppText variant="body" color="textSecondary" align="center">
                Choose how you would like to get in touch or support the project.
              </AppText>
            </View>

            <View style={styles.cards}>
              {cards.map((card, index) => (
                <SupportCard
                  key={card.key}
                  icon={card.icon}
                  title={card.title}
                  subtitle={card.subtitle}
                  onPress={card.onPress}
                  index={index}
                />
              ))}
            </View>
          </>
        ) : (
          <EmptyState
            icon="feedback"
            title="No support channels yet"
            description="Support and feedback destinations have not been set up for this build."
          />
        )}

        <AppText variant="caption" color="textTertiary" align="center">
          {`Version ${version}`}
        </AppText>
      </ScrollView>
    </Screen>
  );
}
