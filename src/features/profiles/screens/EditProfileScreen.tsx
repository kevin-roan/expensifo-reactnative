import { ScrollView, View } from "react-native";
import { router } from "expo-router";
import { Trash } from "phosphor-react-native";

import { AppText, Button, IconButton, Screen, ScreenHeader, TextField } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { InitialsTile } from "../components/InitialsTile";
import { initialsOf } from "../hooks/useProfilesScreen";
import { useEditProfileScreen } from "../hooks/useEditProfileScreen";
import { createStyles } from "./EditProfileScreen.styles";

type EditProfileScreenProps = {
  profileId?: string;
};

/** Create / edit profile form. Creating one also creates its default wallet. */
export function EditProfileScreen({ profileId }: EditProfileScreenProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const screen = useEditProfileScreen(profileId, () => router.back());

  return (
    <Screen
      padded={false}
      footer={
        <View style={styles.footer}>
          <Button
            label="Save"
            variant="primary"
            size="lg"
            fullWidth
            loading={screen.saving}
            disabled={screen.saving}
            onPress={() => {
              void screen.save();
            }}
          />
          {screen.canDelete ? (
            <Button
              label="Delete profile"
              variant="destructive"
              size="md"
              fullWidth
              onPress={screen.confirmDelete}
            />
          ) : null}
        </View>
      }
    >
      <View style={styles.header}>
        <ScreenHeader
          centered
          title={screen.isEditing ? "Edit profile" : "New profile"}
          onBack={() => router.back()}
          right={
            screen.canDelete ? (
              <IconButton variant="surface" onPress={screen.confirmDelete}>
                <Trash size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
              </IconButton>
            ) : undefined
          }
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <View style={styles.preview}>
          <InitialsTile initials={initialsOf(screen.name)} size="xl" variant="inverse" />
          <AppText variant="title">{screen.name || "New profile"}</AppText>
        </View>

        <View style={styles.fields}>
          <TextField
            label="Name"
            placeholder="Profile name"
            value={screen.name}
            onChangeText={screen.changeName}
            autoFocus={!screen.isEditing}
          />

          {screen.error ? (
            <AppText variant="caption" color="textSecondary">
              {screen.error}
            </AppText>
          ) : null}
        </View>
      </ScrollView>
    </Screen>
  );
}
