import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: { gap: theme.spacing.sm },
    field: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      borderCurve: theme.borderCurve,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
      paddingHorizontal: theme.spacing.lg,
      gap: theme.spacing.sm,
      minHeight: theme.layout.fieldHeight,
    },
    /**
     * Android gives a `TextInput` both its own vertical padding and the font's
     * ascender padding, which pushed the text off the field's centre and read
     * as a stray gap above the caret. Both are cleared here, so the value sits
     * on the same optical line as the placeholder and as every label beside it.
     * A multiline field overrides `textAlignVertical` back to `top`.
     */
    input: {
      flex: 1,
      paddingVertical: 0,
      includeFontPadding: false,
      textAlignVertical: "center",
      color: theme.colors.text,
    },
  });
