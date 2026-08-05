import { View } from "react-native";

import { AppText, Badge, ListRow } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import type { MappingFieldEntry } from "../hooks/useCsvMappingStep";
import { createStyles } from "./MappingFieldRow.styles";

type MappingFieldRowProps = {
  entry: MappingFieldEntry;
  onPress: () => void;
};

/** One record field and the CSV column feeding it. */
export function MappingFieldRow({ entry, onPress }: MappingFieldRowProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <ListRow
      title={entry.label}
      subtitle={entry.required ? "Required" : undefined}
      right={
        <View style={styles.value}>
          {entry.column === null ? (
            <Badge label="Not mapped" variant="outline" />
          ) : (
            <AppText variant="labelStrong" numberOfLines={1}>
              {entry.column}
            </AppText>
          )}
        </View>
      }
      showChevron
      onPress={onPress}
    />
  );
}
