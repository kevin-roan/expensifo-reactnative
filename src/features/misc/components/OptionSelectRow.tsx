import { Check } from "phosphor-react-native";

import { ListRow } from "@/components/ui";
import { useTheme } from "@/theme";
import type { SelectOption } from "@/models";

type OptionSelectRowProps = {
  option: SelectOption;
  selected: boolean;
  onPress?: () => void;
};

/** Single-select settings row: title, description caption and a check glyph. */
export function OptionSelectRow({ option, selected, onPress }: OptionSelectRowProps) {
  const theme = useTheme();


  return (
    <ListRow
      title={option.label}
      subtitle={option.description}
      onPress={onPress}
      right={
        selected ? (
          <Check size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
        ) : undefined
      }
    />
  );
}
