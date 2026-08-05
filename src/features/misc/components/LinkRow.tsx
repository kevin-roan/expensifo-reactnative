import { ArrowSquareOut } from "phosphor-react-native";

import { AppText, ListRow } from "@/components/ui";
import { useTheme } from "@/theme";

type LinkRowProps = {
  label: string;
  /** Trailing hint — the destination or a short qualifier. */
  value?: string;
  onPress?: () => void;
};

/** Row that leaves the app, marked with an external-link glyph. */
export function LinkRow({ label, value, onPress }: LinkRowProps) {
  const theme = useTheme();

  return (
    <ListRow
      title={label}
      onPress={onPress}
      right={
        <>
          {value ? (
            <AppText variant="label" color="textTertiary">
              {value}
            </AppText>
          ) : null}
          <ArrowSquareOut
            size={theme.iconSize.sm}
            color={theme.colors.iconMuted}
            weight="bold"
          />
        </>
      }
    />
  );
}
