import { View } from "react-native";
import { router } from "expo-router";
import { CheckCircle } from "phosphor-react-native";

import { AppText, Button, Card, Screen } from "@/components/ui";
import { csvSummaryCopy } from "@/placeholders/csv";
import { csvImportSummary } from "@/placeholders/settings";
import { useTheme, useThemedStyles } from "@/theme";

import { StepIndicator } from "../components/StepIndicator";
import { SummaryStatRow } from "../components/SummaryStatRow";
import { WizardFooter } from "../components/WizardFooter";
import { createStyles } from "./CsvSummaryScreen.styles";

/** Step four — the import result. */
export function CsvSummaryScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Screen
      scroll
      contentContainerStyle={styles.content}
      footer={
        <WizardFooter stacked>
          <Button
            label={csvSummaryCopy.viewRecordsLabel}
            onPress={() => router.replace("/(tabs)")}
          />
          <Button
            label={csvSummaryCopy.doneLabel}
            variant="secondary"
            onPress={() => router.replace("/(tabs)")}
          />
        </WizardFooter>
      }
    >
      <StepIndicator step={4} />

      <View style={styles.success}>
        <CheckCircle size={theme.iconSize.xl} color={theme.colors.icon} weight="fill" />
        <AppText variant="h2" align="center">
          {csvSummaryCopy.headline}
        </AppText>
        <AppText variant="body" color="textSecondary" align="center">
          {csvSummaryCopy.body}
        </AppText>
      </View>

      <Card radiusKey="lg">
        <SummaryStatRow
          label={csvSummaryCopy.statLabels.imported}
          valueLabel={csvImportSummary.importedLabel}
        />
        <SummaryStatRow
          label={csvSummaryCopy.statLabels.skipped}
          valueLabel={csvImportSummary.skippedLabel}
        />
        <SummaryStatRow
          label={csvSummaryCopy.statLabels.duplicates}
          valueLabel={csvImportSummary.duplicateLabel}
        />
        <SummaryStatRow
          label={csvSummaryCopy.statLabels.wallet}
          valueLabel={csvImportSummary.walletLabel}
        />
      </Card>
    </Screen>
  );
}
