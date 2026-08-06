import { Pressable, View } from "react-native";
import { CaretRight } from "phosphor-react-native";

import { AppText } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import type { MappingFieldEntry } from "../hooks/useCsvMappingStep";
import { createStyles } from "./MappingFieldRow.styles";

type MappingFieldRowProps = {
  entry: MappingFieldEntry;
  onPress: () => void;
};

/**
 * One record field and the CSV column feeding it. Every row is the same height
 * and its control keeps a 44pt target whether a column is chosen or not.
 */
export function MappingFieldRow({ entry, onPress }: MappingFieldRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const mapped = entry.column !== null;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.label}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {entry.label}
        </AppText>
        <AppText variant="caption" color="textTertiary">
          {entry.required ? "Required" : "Optional"}
        </AppText>
      </View>

      <View style={[styles.control, mapped && styles.controlMapped]}>
        <AppText
          variant={mapped ? "labelStrong" : "label"}
          color={mapped ? "text" : "textTertiary"}
          numberOfLines={1}
        >
          {entry.column ?? "Not mapped"}
        </AppText>
      </View>

      <CaretRight size={theme.iconSize.sm} color={theme.colors.iconMuted} weight="bold" />
    </Pressable>
  );
}
