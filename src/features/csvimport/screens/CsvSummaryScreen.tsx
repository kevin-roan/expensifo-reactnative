import { useCallback, useEffect } from "react";
import { BackHandler, View } from "react-native";
import { router } from "expo-router";

import { Button, Card, EmptyState, Screen } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { ImportProgress } from "../components/ImportProgress";
import { ImportResult } from "../components/ImportResult";
import { NoticeBanner } from "../components/NoticeBanner";
import { SummaryStatRow } from "../components/SummaryStatRow";
import { WizardFooter } from "../components/WizardFooter";
import { WizardStepHeader } from "../components/WizardStepHeader";
import { useCsvImportRun } from "../hooks/useCsvImportRun";
import { useCsvWizardStore } from "../hooks/wizardStore";
import { createStyles } from "./CsvSummaryScreen.styles";

/** Our importer really does skip duplicates, so the claim is accurate. */
const DUPLICATE_NOTICE =
  "Records that already exist — same date and time, amount, title and " +
  "category — are skipped automatically.";

/** Step four — the summary, the import itself, and its result. */
export function CsvSummaryScreen() {
  const styles = useThemedStyles(createStyles);
  const reset = useCsvWizardStore((state) => state.reset);
  const run = useCsvImportRun();

  // The reference's "Done" pops every route: the wizard closes onto Home.
  const finish = useCallback(() => {
    router.replace("/(tabs)");
    reset();
  }, [reset]);

  // Once the import has run, back cannot return to the wizard's earlier steps —
  // the records are already written. The hardware back button closes onto Home
  // exactly as "Done" does, mirroring the reference's popUntil.
  const finished = run.result !== null;
  useEffect(() => {
    if (!finished) return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      finish();
      return true;
    });
    return () => subscription.remove();
  }, [finished, finish]);

  // The result outranks the empty guard: the wizard is cleared on the way out.
  if (run.result !== null) {
    return (
      <Screen
        scroll
        contentContainerStyle={styles.content}
        footer={
          <WizardFooter>
            <Button label="Done" onPress={finish} style={styles.action} />
          </WizardFooter>
        }
      >
        {/* Same header block as every other step — only the content changes. */}
        <WizardStepHeader title="Import summary" step={4} />
        <ImportResult result={run.result} />
      </Screen>
    );
  }

  if (!run.ready) {
    return (
      <Screen scroll contentContainerStyle={styles.content}>
        <WizardStepHeader title="Import summary" step={4} onBack={() => router.back()} />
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
      <WizardStepHeader
        title="Import summary"
        step={4}
        onBack={run.importing ? undefined : () => router.back()}
      />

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
