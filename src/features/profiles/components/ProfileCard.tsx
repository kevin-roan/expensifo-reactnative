import { View } from "react-native";

import { AppText, Badge, Card } from "@/components/ui";
import type { Profile } from "@/models";
import { profilesCopy } from "@/placeholders/profiles";
import { useThemedStyles } from "@/theme";

import { InitialsTile } from "./InitialsTile";
import { createStyles } from "./ProfileCard.styles";

type ProfileCardProps = {
  profile: Profile;
  active: boolean;
  onPress?: () => void;
};

/** One book of records — the active one inverts its monogram tile. */
export function ProfileCard({ profile, active, onPress }: ProfileCardProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <Card variant={active ? "surface" : "outline"} onPress={onPress} style={styles.card}>
      <InitialsTile
        initials={profile.initials}
        size="lg"
        variant={active ? "inverse" : "surface"}
      />

      <View style={styles.body}>
        <AppText variant="title" numberOfLines={1}>
          {profile.name}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {profile.subtitle}
        </AppText>
        {active ? (
          <Badge label={profilesCopy.activeBadgeLabel} variant="solid" style={styles.badge} />
        ) : null}
      </View>
    </Card>
  );
}
