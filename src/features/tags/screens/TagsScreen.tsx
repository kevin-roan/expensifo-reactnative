import { FlatList, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { router } from "expo-router";

import { EmptyState, Screen, ScreenHeader } from "@/components/ui";
import { staggerDelay, useTheme, useThemedStyles } from "@/theme";

import { EditTagSheet } from "../components/EditTagSheet";
import { TagListRow } from "../components/TagListRow";
import { TagSelectionBar } from "../components/TagSelectionBar";
import { useTagsScreen, type TagRowModel } from "../hooks/useTagsScreen";
import { createStyles } from "./TagsScreen.styles";

/** Tags page: every tag in use, with multi-select rename and delete. */
export function TagsScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const screen = useTagsScreen();

  const renderTag = ({ item, index }: { item: TagRowModel; index: number }) => (
    <Animated.View
      entering={FadeIn.duration(theme.durations.base).delay(staggerDelay(index))}
    >
      <TagListRow
        tag={item}
        selectionMode={screen.selectionMode}
        selected={screen.isSelected(item.name)}
        onPress={() => screen.pressTag(item.name)}
        onLongPress={() => screen.toggle(item.name)}
      />
    </Animated.View>
  );

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        {screen.selectionMode ? (
          <TagSelectionBar
            count={screen.selected.length}
            onClose={screen.clearSelection}
            onRename={screen.openRename}
            onDelete={screen.confirmDelete}
          />
        ) : (
          /* Drawn even on iOS: the bar swaps for the selection bar with state,
             which a native stack header cannot do — its options would linger
             behind the selection bar. */
          <ScreenHeader drawn title="Tags" onBack={() => router.back()} />
        )}
      </View>

      <FlatList
        data={screen.tags}
        keyExtractor={(item) => item.name}
        renderItem={renderTag}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        ListEmptyComponent={
          screen.loading ? null : (
            <EmptyState
              icon="tag"
              title="No tags yet"
              description="Tags appear here once you add them to a record."
            />
          )
        }
      />

      <EditTagSheet
        visible={screen.renameVisible}
        value={screen.renameValue}
        error={screen.renameError}
        onChange={screen.changeRenameValue}
        onSubmit={() => {
          void screen.submitRename();
        }}
        onClose={screen.closeRename}
      />
    </Screen>
  );
}
