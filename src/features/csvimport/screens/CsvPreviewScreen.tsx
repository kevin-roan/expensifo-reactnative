import { View } from "react-native";
import { router } from "expo-router";

import { AppText, Button, EmptyState, Screen } from "@/components/ui";
import { autoMap } from "@/lib/csv/mapping";
import { useThemedStyles } from "@/theme";

import { PreviewTable } from "../components/PreviewTable";
import { WizardFooter } from "../components/WizardFooter";
import { WizardStepHeader } from "../components/WizardStepHeader";
import { useCsvWizardStore } from "../hooks/wizardStore";
import { createStyles } from "./CsvPreviewScreen.styles";

/** How many rows the preview table shows before it stops and counts. */
const PREVIEW_ROWS = 5;

/** Step two — what the parser made of the pasted text. */
export function CsvPreviewScreen() {
  const styles = useThemedStyles(createStyles);
  const headers = useCsvWizardStore((state) => state.headers);
  const rows = useCsvWizardStore((state) => state.rows);
  const setMapping = useCsvWizardStore((state) => state.setMapping);

  const continueToMapping = () => {
    setMapping(autoMap(headers));
    router.push("/settings/csv-import/mapping");
  };

  if (rows.length === 0) {
    return (
      <Screen scroll contentContainerStyle={styles.content}>
        <WizardStepHeader title="CSV preview" step={2} onBack={() => router.back()} />
        <EmptyState
          icon="note"
          title="Nothing parsed yet"
          description="Go back and paste the contents of a CSV file."
          actionLabel="Back to paste"
          onActionPress={() => router.back()}
        />
      </Screen>
    );
  }

  const remaining = rows.length - PREVIEW_ROWS;

  return (
    <Screen
      scroll
      contentContainerStyle={styles.content}
      footer={
        <WizardFooter>
          <Button
            label="Back"
            variant="secondary"
            onPress={() => router.back()}
            style={styles.action}
          />
          <Button
            label="Continue to mapping"
            onPress={continueToMapping}
            style={styles.action}
          />
        </WizardFooter>
      }
    >
      <WizardStepHeader title="CSV preview" step={2} onBack={() => router.back()} />

      <View style={styles.block}>
        <AppText variant="caption" color="textSecondary">
          {`${rows.length} rows, ${headers.length} columns`}
        </AppText>
        <PreviewTable headers={headers} rows={rows.slice(0, PREVIEW_ROWS)} />
        {remaining > 0 ? (
          <AppText variant="caption" color="textTertiary">
            {`... and ${remaining} more rows`}
          </AppText>
        ) : null}
      </View>
    </Screen>
  );
}
