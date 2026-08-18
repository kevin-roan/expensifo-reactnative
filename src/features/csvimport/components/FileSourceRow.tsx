import { View } from "react-native";
import { FileArrowUp, FileCsv } from "phosphor-react-native";

import { AppText, Button } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./FileSourceRow.styles";

type FileSourceRowProps = {
  /** The file already read, shown so the user can see what they chose. */
  fileName: string | null;
  busy: boolean;
  onPress: () => void;
};

/**
 * The first of the two ways a CSV arrives: a file from the device. The paste
 * box below it is the other, and the rule between them says so — the reference
 * offers the same pair on the same step.
 */
export function FileSourceRow({ fileName, busy, onPress }: FileSourceRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <>
      <View style={styles.wrapper}>
        <Button
          label={busy ? "Opening…" : "Choose CSV file"}
          variant="secondary"
          fullWidth
          loading={busy}
          onPress={onPress}
          iconLeft={
            <FileArrowUp
              size={theme.iconSize.sm}
              color={theme.colors.text}
              weight="bold"
            />
          }
        />
        {fileName === null ? null : (
          <View style={styles.chosen}>
            <FileCsv
              size={theme.iconSize.xs}
              color={theme.colors.iconMuted}
              weight="regular"
            />
            <AppText variant="caption" color="textTertiary">
              {fileName}
            </AppText>
          </View>
        )}
      </View>

      <View style={styles.separator}>
        <View style={styles.rule} />
        <AppText variant="overline" color="textTertiary">
          or paste
        </AppText>
        <View style={styles.rule} />
      </View>
    </>
  );
}
