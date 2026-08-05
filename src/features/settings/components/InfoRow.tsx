import { AppText, IconTile, ListRow } from "@/components/ui";
import type { IconName } from "@/components/ui";

type InfoRowProps = {
  title: string;
  value: string;
  icon: IconName;
};

/** Read-only settings row — a label and a static value, no affordance. */
export function InfoRow({ title, value, icon }: InfoRowProps) {
  return (
    <ListRow
      title={title}
      left={<IconTile name={icon} size="sm" variant="surface" />}
      right={
        <AppText variant="label" color="textSecondary">
          {value}
        </AppText>
      }
    />
  );
}
