import { FlatList, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { router } from "expo-router";

import { EmptyState, FloatingAddButton, Screen, ScreenHeader } from "@/components/ui";
import { staggerDelay, useTheme, useThemedStyles } from "@/theme";

import { DefaultProfileSheet } from "../components/DefaultProfileSheet";
import { ProfileListRow } from "../components/ProfileListRow";
import { useProfilesScreen, type ProfileRowModel } from "../hooks/useProfilesScreen";
import { createStyles } from "./ProfilesScreen.styles";

/** Profiles page: one row per book of records, active and predefined marked apart. */
export function ProfilesScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const screen = useProfilesScreen();

  const renderProfile = ({ item, index }: { item: ProfileRowModel; index: number }) => (
    <Animated.View
      entering={FadeIn.duration(theme.durations.base).delay(staggerDelay(index))}
    >
      <ProfileListRow
        profile={item}
        onPress={() => {
          void screen.select(item.id, () => router.back());
        }}
        onLongPress={() => screen.openDefaultSheet(item.id)}
        onEdit={() =>
          router.push({ pathname: "/profiles/edit", params: { id: String(item.id) } })
        }
      />
    </Animated.View>
  );

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader title="Profiles" onBack={() => router.back()} />
      </View>

      <FlatList
        data={screen.profiles}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderProfile}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        ListEmptyComponent={
          screen.loading ? null : (
            <EmptyState
              icon="people"
              title="No profiles yet"
              description="A profile keeps its own records, wallets and recurrent patterns."
            />
          )
        }
      />

      <FloatingAddButton onPress={() => router.push("/profiles/edit")} />

      <DefaultProfileSheet
        profile={screen.sheetProfile}
        onConfirm={() => {
          void screen.makeDefault();
        }}
        onClose={screen.closeDefaultSheet}
      />
    </Screen>
  );
}
