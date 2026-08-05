import { View } from "react-native";

import { BottomSheet, Button, TextField } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./SheetList.styles";

type SaveMappingSheetProps = {
  visible: boolean;
  name: string;
  onNameChange: (next: string) => void;
  onSave: () => void;
  onClose: () => void;
};

/** Names the current mapping so the next import can load it back. */
export function SaveMappingSheet({
  visible,
  name,
  onNameChange,
  onSave,
  onClose,
}: SaveMappingSheetProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Save mapping">
      <View style={styles.field}>
        <TextField
          label="Name"
          value={name}
          onChangeText={onNameChange}
          placeholder="Bank statement"
          autoCapitalize="sentences"
          helperText="Saving under an existing name replaces it."
        />
        <Button label="Save" onPress={onSave} disabled={name.trim() === ""} fullWidth />
      </View>
    </BottomSheet>
  );
}
