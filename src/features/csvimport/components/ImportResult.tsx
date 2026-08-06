import { View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { CheckCircle, WarningCircle } from "phosphor-react-native";

import { AppText, Card } from "@/components/ui";
import type { CsvImportResult as ImportOutcome } from "@/db/repositories/csvImport";
import { motion, useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./ImportResult.styles";
import { SummaryStatRow } from "./SummaryStatRow";

type ImportResultProps = {
  result: ImportOutcome;
};

/** What the import actually did, once it has finished. */
export function ImportResult({ result }: ImportResultProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const success = result.imported > 0;
  const Icon = success ? CheckCircle : WarningCircle;

  return (
    <Animated.View
      entering={FadeIn.duration(motion.durations.base)}
      style={styles.container}
    >
      <View style={styles.header}>
        <View style={styles.tile}>
          <Icon
            size={theme.iconSize.xl}
            color={theme.colors.inverseText}
            weight="regular"
          />
        </View>
        <View style={styles.text}>
          <AppText variant="h2" align="center">
            {success ? "Import complete" : "Nothing imported"}
          </AppText>
          <AppText variant="body" color="textSecondary" align="center">
            {success
              ? "The records are in your history."
              : "Every row was either a duplicate or could not be read."}
          </AppText>
        </View>
      </View>

      <Card radiusKey="lg">
        <SummaryStatRow label="Records imported" valueLabel={String(result.imported)} />
        <SummaryStatRow
          label="Skipped (duplicates)"
          valueLabel={String(result.skippedDuplicates)}
        />
        <SummaryStatRow
          label="Skipped (errors)"
          valueLabel={String(result.skippedErrors)}
        />
        <SummaryStatRow label="Rows read" valueLabel={String(result.totalRows)} />
      </Card>
    </Animated.View>
  );
}
