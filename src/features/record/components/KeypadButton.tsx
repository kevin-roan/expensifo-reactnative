import type { ReactNode } from "react";
import { Pressable } from "react-native";

import { AppText } from "@/components/ui";
import type { KeypadAppearance } from "@/features/misc";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./InAppKeypad.styles";

type KeypadButtonProps = {
  label?: string;
  icon?: ReactNode;
  /** What the key is called out loud — required when it draws only a glyph. */
  accessibilityLabel?: string;
  variant?: "main" | "secondary" | "submit";
  disabled?: boolean;
  /** The persisted keypad appearance; keys follow it instead of the surface tokens. */
  appearance: KeypadAppearance;
  onPress: () => void;
  onLongPress?: () => void;
};

/** One calculator key. Flat on Android, softly raised on iOS via the styles. */
export function KeypadButton({
  label,
  icon,
  accessibilityLabel,
  variant = "main",
  disabled = false,
  appearance,
  onPress,
  onLongPress,
}: KeypadButtonProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const submit = variant === "submit";
  /** The scale preference may shrink a key, but never past the 44pt minimum. */
  const keyHeight = Math.max(appearance.keyHeight, theme.layout.iconTile);

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.key,
        { minHeight: keyHeight },
        variant === "secondary" && styles.keySecondary,
        !submit && { backgroundColor: appearance.button },
        submit && styles.keySubmit,
        disabled && styles.keyDisabled,
        pressed && styles.pressed,
      ]}
    >
      {icon ??
        (label !== undefined ? (
          <AppText
            variant="title"
            color="inverseText"
            tint={submit ? undefined : appearance.text}
          >
            {label}
          </AppText>
        ) : null)}
    </Pressable>
  );
}
