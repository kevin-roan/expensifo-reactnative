import { AppText, IconTile, ListRow } from "@/components/ui";
import type { IconName } from "@/components/ui";

type RecordDetailRowProps = {
  /** A registry key; an unknown one falls back inside `IconTile`. */
  icon: IconName | string;
  label: string;
  value?: string;
  onPress: () => void;
};

/** Navigation-style detail row: icon tile, label, current value, chevron. */
export function RecordDetailRow({ icon, label, value, onPress }: RecordDetailRowProps) {
  return (
    <ListRow
      title={label}
      left={<IconTile name={icon} size="sm" variant="surface" />}
      right={
        value ? (
          <AppText variant="label" color="textSecondary" numberOfLines={1}>
            {value}
          </AppText>
        ) : undefined
      }
      showChevron
      onPress={onPress}
    />
  );
}
