import { AmountText, IconTile, ListRow } from "@/components/ui";
import type { Transaction } from "@/models";

type RecordRowProps = {
  record: Transaction;
  onSelect: (id: string) => void;
};

/** One transaction line inside the drill-down records list. */
export function RecordRow({ record, onSelect }: RecordRowProps) {
  const handlePress = () => {
    onSelect(record.id);
  };

  return (
    <ListRow
      title={record.title}
      subtitle={`${record.dateLabel} · ${record.walletName}`}
      left={<IconTile name={record.icon} size="sm" shape="squircle" />}
      right={
        <AmountText
          value={record.amountLabel}
          direction={record.direction === "transfer" ? "neutral" : record.direction}
          variant="amountSmall"
          showArrow
        />
      }
      onPress={handlePress}
    />
  );
}
