import { Chip, ListRow } from "@/components/ui";
import type { CsvColumnMapping } from "@/models";

type MappingRowProps = {
  column: CsvColumnMapping;
  targetLabel: string;
  onPress?: () => void;
};

/** One source column mapped to a target record field. */
export function MappingRow({ column, targetLabel, onPress }: MappingRowProps) {

  return (
    <ListRow
      title={column.sourceColumn}
      subtitle={column.sampleValue}
      right={<Chip label={targetLabel} size="sm" onPress={onPress} />}
      onPress={onPress}
    />
  );
}
