import { Switch } from "react-native";

import { useTheme } from "@/theme";

type ToggleProps = {
  value: boolean;
  onValueChange?: (value: boolean) => void;
  disabled?: boolean;
};

/** Native platform switch, tinted with the theme's accent. */
export function Toggle({ value, onValueChange, disabled = false }: ToggleProps) {
  const theme = useTheme();

  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      trackColor={{ false: theme.colors.surfaceSunken, true: theme.colors.accent }}
      thumbColor={value ? theme.colors.onAccent : theme.colors.background}
      ios_backgroundColor={theme.colors.surfaceSunken}
    />
  );
}
