import { Pressable, View } from "react-native";
import { Check, PencilSimple } from "phosphor-react-native";

import { AppText, IconButton } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import type { ProfileRowModel } from "../hooks/useProfilesScreen";
import { InitialsTile } from "./InitialsTile";
import { createStyles } from "./ProfileListRow.styles";

type ProfileListRowProps = {
  profile: ProfileRowModel;
  onPress: () => void;
  onLongPress: () => void;
  onEdit: () => void;
};

/**
 * A profile row. The check marks the profile currently in use; the
 * "Predefined" subtitle marks the one the app starts on — two different things.
 */
export function ProfileListRow({
  profile,
  onPress,
  onLongPress,
  onEdit,
}: ProfileListRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [
        styles.row,
        profile.isActive && styles.rowActive,
        pressed && styles.rowPressed,
      ]}
    >
      <InitialsTile
        initials={profile.initials}
        size="sm"
        variant={profile.isActive ? "inverse" : "surface"}
      />

      <View style={styles.body}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {profile.name}
        </AppText>
        {profile.isDefault ? (
          <AppText variant="caption" color="textSecondary">
            Predefined
          </AppText>
        ) : null}
      </View>

      {profile.isActive ? (
        <Check size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
      ) : null}

      <IconButton variant="plain" size="sm" onPress={onEdit}>
        <PencilSimple size={theme.iconSize.sm} color={theme.colors.iconMuted} weight="bold" />
      </IconButton>
    </Pressable>
  );
}
