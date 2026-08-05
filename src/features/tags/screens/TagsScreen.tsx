import { Fragment, useState } from "react";
import { ScrollView, View } from "react-native";
import { router } from "expo-router";

import { Divider, Screen, ScreenHeader, SettingGroup } from "@/components/ui";
import { tags } from "@/placeholders/settings";
import { tagsScreenCopy } from "@/placeholders/tagsRecurring";
import { useThemedStyles } from "@/theme";

import { EditTagSheet } from "../components/EditTagSheet";
import { TagListRow } from "../components/TagListRow";
import { createStyles } from "./TagsScreen.styles";

/** Tags page: the list of existing tags with a rename sheet. */
export function TagsScreen() {
  const styles = useThemedStyles(createStyles);
  const [editVisible, setEditVisible] = useState(false);

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader title={tagsScreenCopy.title} onBack={() => router.back()} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <SettingGroup title={tagsScreenCopy.listGroupTitle}>
          {tags.map((tag, index) => (
            <Fragment key={tag.id}>
              {index > 0 ? <Divider inset /> : null}
              <TagListRow tag={tag} onPress={() => setEditVisible(true)} />
            </Fragment>
          ))}
        </SettingGroup>
      </ScrollView>

      <EditTagSheet
        visible={editVisible}
        tagName={tags[0].name}
        onClose={() => setEditVisible(false)}
      />
    </Screen>
  );
}
