import { AmountText, IconTile, ListRow } from "@/components/ui";
import type { RecurringPattern } from "@/models";

type RecurringPatternRowProps = {
  pattern: RecurringPattern;
  onPress?: () => void;
};

/** One recurring pattern: category icon, title, day and amount. */
export function RecurringPatternRow({ pattern, onPress }: RecurringPatternRowProps) {
  return (
    <ListRow
      title={pattern.title}
      subtitle={pattern.nextOccurrenceLabel}
      left={<IconTile name={pattern.icon} size="sm" variant="surface" />}
      right={
        <AmountText
          value={pattern.amountLabel}
          direction={pattern.direction}
          variant="amount"
        />
      }
      onPress={onPress}
    />
  );
}
