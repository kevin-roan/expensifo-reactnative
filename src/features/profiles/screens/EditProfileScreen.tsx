import { useState } from "react";
import { ScrollView, View } from "react-native";
import { router } from "expo-router";
import { Trash } from "phosphor-react-native";

import {
  AppText,
  Button,
  IconButton,
  Screen,
  ScreenHeader,
  SettingGroup,
  SettingNavRow,
  TextField,
} from "@/components/ui";
import { profiles } from "@/placeholders";
import { editProfileCopy } from "@/placeholders/profiles";
import { useTheme, useThemedStyles } from "@/theme";

import { CurrencySheet } from "../components/CurrencySheet";
import { InitialsTile } from "../components/InitialsTile";
import { createStyles } from "./EditProfileScreen.styles";

type EditProfileScreenProps = {
  profileId?: string;
};

/** Create / edit profile form. */
export function EditProfileScreen({ profileId }: EditProfileScreenProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const [currencySheetVisible, setCurrencySheetVisible] = useState(false);

  const isEditing = Boolean(profileId);
  const profile = profiles[0];

  return (
    <Screen
      padded={false}
      footer={
        <View style={styles.footer}>
          <Button
            label={editProfileCopy.saveLabel}
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => router.back()}
          />
          {isEditing ? (
            <Button
              label={editProfileCopy.deleteLabel}
              variant="destructive"
              size="md"
              fullWidth
              onPress={() => router.back()}
            />
          ) : null}
        </View>
      }
    >
      <View style={styles.header}>
        <ScreenHeader
          centered
          title={isEditing ? editProfileCopy.editTitle : editProfileCopy.createTitle}
          onBack={() => router.back()}
          right={
            isEditing ? (
              <IconButton variant="surface">
                <Trash size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
              </IconButton>
            ) : undefined
          }
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.preview}>
          <InitialsTile
            initials={isEditing ? profile.initials : editProfileCopy.previewFallbackInitials}
            size="xl"
            variant="inverse"
          />
          <AppText variant="caption" color="textTertiary">
            {editProfileCopy.defaultCurrencyCode}
          </AppText>
        </View>

        <TextField
          label={editProfileCopy.nameLabel}
          placeholder={editProfileCopy.namePlaceholder}
          value={isEditing ? profile.name : ""}
        />

        <View style={styles.group}>
          <SettingGroup>
            <SettingNavRow
              title={editProfileCopy.currencyRowTitle}
              icon="cash"
              value={editProfileCopy.defaultCurrencyCode}
              onPress={() => setCurrencySheetVisible(true)}
            />
          </SettingGroup>
        </View>
      </ScrollView>

      <CurrencySheet
        visible={currencySheetVisible}
        selectedCode={editProfileCopy.defaultCurrencyCode}
        onClose={() => setCurrencySheetVisible(false)}
      />
    </Screen>
  );
}
