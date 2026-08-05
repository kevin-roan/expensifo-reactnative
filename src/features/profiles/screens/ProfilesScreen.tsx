import { ScrollView, View } from "react-native";
import { router } from "expo-router";
import { Plus } from "phosphor-react-native";

import { AppText, IconButton, Screen, ScreenHeader } from "@/components/ui";
import { profiles } from "@/placeholders";
import { profilesCopy } from "@/placeholders/profiles";
import { useTheme, useThemedStyles } from "@/theme";

import { ProfileCard } from "../components/ProfileCard";
import { createStyles } from "./ProfilesScreen.styles";

/** Profiles page: one card per book of records. */
export function ProfilesScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader
          title={profilesCopy.title}
          onBack={() => router.back()}
          right={
            <IconButton onPress={() => router.push("/profiles/edit")} variant="inverse">
              <Plus
                size={theme.iconSize.md}
                color={theme.colors.inverseText}
                weight="bold"
              />
            </IconButton>
          }
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <AppText variant="body" color="textSecondary" style={styles.intro}>
          {profilesCopy.intro}
        </AppText>

        {profiles.map((profile) => (
          <ProfileCard
            key={profile.id}
            profile={profile}
            active={Boolean(profile.active)}
            onPress={() =>
              router.push({ pathname: "/profiles/edit", params: { id: profile.id } })
            }
          />
        ))}
      </ScrollView>
    </Screen>
  );
}
