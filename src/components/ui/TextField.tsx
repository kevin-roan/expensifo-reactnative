import type { ReactNode } from "react";
import { TextInput, View, type TextInputProps, type ViewStyle } from "react-native";

import { useTheme, useThemedStyles } from "@/theme";
import { AppText } from "./AppText";
import { createStyles } from "./TextField.styles";

type TextFieldProps = TextInputProps & {
  label?: string;
  helperText?: string;
  left?: ReactNode;
  right?: ReactNode;
  containerStyle?: ViewStyle;
};

export function TextField({
  label,
  helperText,
  left,
  right,
  containerStyle,
  style,
  ...rest
}: TextFieldProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <AppText variant="label" color="textSecondary">
          {label}
        </AppText>
      ) : null}
      <View style={styles.field}>
        {left}
        <TextInput
          {...rest}
          placeholderTextColor={theme.colors.textTertiary}
          // Left alone, the caret and the selection band are the platform's own
          // blue — the one colour in the app nobody chose.
          selectionColor={theme.colors.accent}
          cursorColor={theme.colors.accent}
          style={[styles.input, theme.typography.body, style]}
        />
        {right}
      </View>
      {helperText ? (
        <AppText variant="caption" color="textTertiary">
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}
