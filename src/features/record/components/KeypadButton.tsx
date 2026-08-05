import type { ReactNode } from "react";
import { Pressable } from "react-native";

import { AppText } from "@/components/ui";
import type { KeypadAppearance } from "@/features/misc";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./InAppKeypad.styles";

type KeypadButtonProps = {
  label?: string;
  icon?: ReactNode;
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
  variant = "main",
  disabled = false,
  appearance,
  onPress,
  onLongPress,
}: KeypadButtonProps) {
  const styles = useThemedStyles(createStyles);
  const submit = variant === "submit";

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [
        styles.key,
        { minHeight: appearance.keyHeight },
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
