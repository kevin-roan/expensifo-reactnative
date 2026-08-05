import { Pressable, View } from "react-native";
import { Check } from "phosphor-react-native";

import { useTheme, useThemedStyles } from "@/theme";
import { AppText } from "./AppText";
import { createStyles } from "./CheckRow.styles";

type CheckRowProps = {
  label: string;
  checked: boolean;
  onToggle: () => void;
};

/** A labelled checkbox — "Make it default", "Select all". */
export function CheckRow({ label, checked, onToggle }: CheckRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Pressable
      onPress={onToggle}
      hitSlop={theme.layout.hitSlop}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked ? (
          <Check size={theme.iconSize.xs} color={theme.colors.onAccent} weight="bold" />
        ) : null}
      </View>
      <AppText variant="label">{label}</AppText>
    </Pressable>
  );
}
