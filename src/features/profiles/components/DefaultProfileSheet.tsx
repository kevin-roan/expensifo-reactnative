import { CheckCircle } from "phosphor-react-native";

import { BottomSheet, ListRow } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import type { ProfileRowModel } from "../hooks/useProfilesScreen";
import { createStyles } from "./DefaultProfileSheet.styles";

type DefaultProfileSheetProps = {
  profile: ProfileRowModel | null;
  onConfirm: () => void;
  onClose: () => void;
};

/** Long-press sheet: make this the profile loaded on every app start. */
export function DefaultProfileSheet({
  profile,
  onConfirm,
  onClose,
}: DefaultProfileSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const alreadyDefault = profile?.isDefault ?? false;

  return (
    <BottomSheet visible={profile !== null} onClose={onClose} title={profile?.name}>
      <ListRow
        title={
          alreadyDefault
            ? "Already predefined for app start"
            : "Set as predefined for app start"
        }
        subtitle="This profile will be loaded on every app start."
        left={
          <CheckCircle
            size={theme.iconSize.lg}
            color={alreadyDefault ? theme.colors.iconMuted : theme.colors.icon}
            weight={alreadyDefault ? "fill" : "regular"}
          />
        }
        style={alreadyDefault ? styles.disabled : undefined}
        onPress={alreadyDefault ? undefined : onConfirm}
      />
    </BottomSheet>
  );
}
