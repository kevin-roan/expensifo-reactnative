import { TextInput, View, type ViewStyle } from "react-native";
import { MagnifyingGlass, X } from "phosphor-react-native";

import { useTheme, useThemedStyles } from "@/theme";
import { IconButton } from "./IconButton";
import { createStyles } from "./SearchBar.styles";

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
  const styles = useThemedStyles(createStyles);

  return (
    <View style={[styles.row, style]}>
      <MagnifyingGlass size={theme.iconSize.md} color={theme.colors.iconMuted} weight="bold" />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textTertiary}
        selectionColor={theme.colors.accent}
        cursorColor={theme.colors.accent}
        style={[styles.input, theme.typography.body]}
      />
      {value.length > 0 ? (
        <IconButton variant="plain" size="sm" onPress={onClear}>
          <X size={theme.iconSize.sm} color={theme.colors.iconMuted} weight="bold" />
        </IconButton>
      ) : null}
    </View>
  );
}
