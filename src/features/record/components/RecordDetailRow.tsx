import { CaretRight } from "phosphor-react-native";

import { FieldRow, FieldValue } from "@/components/ui";
import type { IconName } from "@/components/ui";
import { useTheme } from "@/theme";

type RecordDetailRowProps = {
  /** A registry key; an unknown one falls back inside the tile. */
  icon: IconName | string;
  label: string;
  value: string;
  /** True when the value is a prompt rather than a choice already made. */
  empty?: boolean;
  /** Absent in the read-only view — the row renders inert, without a chevron. */
  onPress?: () => void;
};

/**
 * A field row that opens a screen of its own — the category picker.
 *
 * It stacks its label over its value like every other row of the form rather
 * than hanging the value on the right, so the group reads as one list; the
 * chevron is what says this one leaves the screen.
 */
export function RecordDetailRow({
  icon,
  label,
  value,
  empty = false,
  onPress,
}: RecordDetailRowProps) {
  const theme = useTheme();

  return (
    <FieldRow
      icon={icon}
      right={
        onPress ? (
          <CaretRight size={theme.iconSize.sm} color={theme.colors.iconMuted} weight="bold" />
        ) : undefined
      }
    >
      <FieldValue label={label} value={value} empty={empty} onPress={onPress} />
    </FieldRow>
  );
}
