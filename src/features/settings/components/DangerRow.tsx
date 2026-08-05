import { Trash } from "phosphor-react-native";

import { ListRow } from "@/components/ui";
import { useTheme } from "@/theme";

type DangerRowProps = {
  title: string;
  subtitle: string;
  onPress: () => void;
};

/** Settings row for the one irreversible action of the app. */
export function DangerRow({ title, subtitle, onPress }: DangerRowProps) {
  const theme = useTheme();

  return (
    <ListRow
      title={title}
      subtitle={subtitle}
      onPress={onPress}
      right={
        <Trash size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
      }
    />
  );
}
