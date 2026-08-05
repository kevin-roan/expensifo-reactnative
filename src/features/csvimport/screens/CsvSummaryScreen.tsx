import { View } from "react-native";
import { router } from "expo-router";

import { Button, Card, EmptyState, Screen, ScreenHeader } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { ImportProgress } from "../components/ImportProgress";
import { ImportResult } from "../components/ImportResult";
import { NoticeBanner } from "../components/NoticeBanner";
import { StepIndicator } from "../components/StepIndicator";
import { SummaryStatRow } from "../components/SummaryStatRow";
import { WizardFooter } from "../components/WizardFooter";
import { useCsvImportRun } from "../hooks/useCsvImportRun";
import { useCsvWizardStore } from "../hooks/wizardStore";
import { createStyles } from "./CsvSummaryScreen.styles";

/** Our importer really does skip duplicates, so the claim is accurate. */
const DUPLICATE_NOTICE =
  "Records that already exist — same date and time, amount, title, category and " +
  "wallet — are skipped automatically.";

/** Step four — the summary, the import itself, and its result. */
export function CsvSummaryScreen() {
  const styles = useThemedStyles(createStyles);
  const reset = useCsvWizardStore((state) => state.reset);
  const run = useCsvImportRun();

  const finish = (destination: "/(tabs)" | "/(tabs)/settings") => {
    router.replace(destination);
    reset();
  };

  // The result outranks the empty guard: the wizard is cleared on the way out.
  if (run.result !== null) {
    return (
      <Screen
        scroll
        contentContainerStyle={styles.content}
        footer={
          <WizardFooter>
            <Button
              label="View records"
              onPress={() => finish("/(tabs)")}
              style={styles.action}
            />
            <Button
              label="Done"
              variant="secondary"
              onPress={() => finish("/(tabs)/settings")}
              style={styles.action}
            />
          </WizardFooter>
        }
      >
        <StepIndicator step={4} />
        <ImportResult result={run.result} />
      </Screen>
    );
  }

  if (!run.ready) {
    return (
      <Screen>
        <ScreenHeader title="Import summary" onBack={() => router.back()} />
        <EmptyState
          icon="note"
          title="Nothing to import"
          description="Go back and paste the contents of a CSV file."
          actionLabel="Back"
          onActionPress={() => router.back()}
        />
      </Screen>
    );
  }

  return (
    <Screen
      scroll
      contentContainerStyle={styles.content}
      footer={
        run.importing ? undefined : (
          <WizardFooter>
            <Button
              label="Back"
              variant="secondary"
              onPress={() => router.back()}
              style={styles.action}
            />
            <Button
              label="Import"
              disabled={!run.canImport}
              onPress={() => {
                void run.runImport();
              }}
              style={styles.action}
            />
          </WizardFooter>
        )
      }
    >
      <View>
        <ScreenHeader
          title="Import summary"
          onBack={run.importing ? undefined : () => router.back()}
        />
        <StepIndicator step={4} />
      </View>

      {run.importing ? (
        <ImportProgress progress={run.progress} />
      ) : (
        <View style={styles.block}>
          <Card radiusKey="lg">
            {run.stats.map((stat) => (
              <SummaryStatRow key={stat.label} label={stat.label} valueLabel={stat.value} />
            ))}
          </Card>
          {run.warnings.length > 0 ? (
            <NoticeBanner tone="alert" messages={run.warnings} />
          ) : null}
          <NoticeBanner messages={DUPLICATE_NOTICE} />
          {run.error === null ? null : <NoticeBanner tone="alert" messages={run.error} />}
        </View>
      )}
    </Screen>
  );
}
