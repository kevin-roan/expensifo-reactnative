import { View } from "react-native";
import { ArrowCounterClockwise, ShareNetwork, Trash } from "phosphor-react-native";

import { AppText, BottomSheet, Divider, ListRow } from "@/components/ui";
import { useTheme } from "@/theme";
import { backupEntryActions } from "@/placeholders/backup";

type BackupEntryMenuSheetProps = {
  visible: boolean;
  title: string;
  fileName?: string;
  onClose: () => void;
};

/** Overflow menu for a single backup file: restore, share or delete. */
export function BackupEntryMenuSheet({
  visible,
  title,
  fileName,
  onClose,
}: BackupEntryMenuSheetProps) {
  const theme = useTheme();

  const glyphs = {
    restore: ArrowCounterClockwise,
    share: ShareNetwork,
    delete: Trash,
  } as const;

  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      <View>
        {fileName ? (
          <AppText variant="caption" color="textTertiary">
            {fileName}
          </AppText>
        ) : null}

        {backupEntryActions.map((action, index) => {
          const Glyph = glyphs[action.key];


          return (
            <View key={action.key}>
              {index > 0 ? <Divider /> : null}
              <ListRow
                title={action.label}
                subtitle={action.description}
                left={
                  <Glyph size={theme.iconSize.md} color={theme.colors.icon} weight="regular" />
                }
                onPress={onClose}
              />
            </View>
          );
        })}
      </View>
    </BottomSheet>
  );
}
