import { View } from "react-native";

import { BottomSheet, Chip } from "@/components/ui";
import { recordDraft, recordEditorCopy } from "@/placeholders/record";
import { tags } from "@/placeholders/settings";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./TagPickerSheet.styles";

type TagPickerSheetProps = {
  visible: boolean;
  onClose: () => void;
};

/** Multi-select tag sheet built from chips. */
export function TagPickerSheet({ visible, onClose }: TagPickerSheetProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <BottomSheet visible={visible} onClose={onClose} title={recordEditorCopy.tagSheetTitle}>
      <View style={styles.chips}>
        {tags.map((tag) => (
          <Chip
            key={tag.id}
            label={tag.name}
            selected={recordDraft.selectedTagIds.includes(tag.id)}
          />
        ))}
      </View>
    </BottomSheet>
  );
}
