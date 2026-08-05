import { StyleSheet, TextInput, View, type ViewStyle } from "react-native";
import { MagnifyingGlass, X } from "phosphor-react-native";

import { useTheme } from "@/theme";
import { IconButton } from "./IconButton";

type SearchBarProps = {
  value: string;
  onChangeText?: (value: string) => void;
  placeholder?: string;
  onClear?: () => void;
  style?: ViewStyle;
};

export function SearchBar({
  value,
  onChangeText,
  placeholder = "Search",
  onClear,
  style,
}: SearchBarProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: theme.colors.background,
          borderRadius: theme.radius.pill,
          paddingHorizontal: theme.spacing.lg,
          gap: theme.spacing.sm,
          height: 52,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
        },
        theme.elevation.low as ViewStyle,
        style,
      ]}
    >
      <MagnifyingGlass size={theme.iconSize.md} color={theme.colors.iconMuted} weight="bold" />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textTertiary}
        style={[styles.input, theme.typography.body, { color: theme.colors.text }]}
      />
      {value.length > 0 ? (
        <IconButton variant="plain" size="sm" onPress={onClear}>
          <X size={theme.iconSize.sm} color={theme.colors.iconMuted} weight="bold" />
        </IconButton>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  input: { flex: 1, paddingVertical: 0 },
});
