import type { ReactNode } from "react";
import { StyleSheet, TextInput, View, type TextInputProps, type ViewStyle } from "react-native";

import { useTheme } from "@/theme";
import { AppText } from "./AppText";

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

  return (
    <View style={[{ gap: theme.spacing.sm }, containerStyle]}>
      {label ? (
        <AppText variant="label" color="textSecondary">
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.field,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.md,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: theme.colors.border,
            paddingHorizontal: theme.spacing.lg,
            gap: theme.spacing.sm,
            minHeight: 52,
          },
        ]}
      >
        {left}
        <TextInput
          {...rest}
          placeholderTextColor={theme.colors.textTertiary}
          style={[
            styles.input,
            theme.typography.body,
            { color: theme.colors.text },
            style,
          ]}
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

const styles = StyleSheet.create({
  field: { flexDirection: "row", alignItems: "center" },
  input: { flex: 1, paddingVertical: 0 },
});
