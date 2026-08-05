import { View } from "react-native";
import { router } from "expo-router";

import { AppText, Button, Screen, ScreenHeader } from "@/components/ui";
import { csvPreviewCopy } from "@/placeholders/csv";
import { csvPreviewHeader, csvPreviewRows } from "@/placeholders/settings";
import { useThemedStyles } from "@/theme";

import { PreviewTable } from "../components/PreviewTable";
import { StepIndicator } from "../components/StepIndicator";
import { WizardFooter } from "../components/WizardFooter";
import { createStyles } from "./CsvPreviewScreen.styles";

/** Step three — read-only preview of the parsed rows. */
export function CsvPreviewScreen() {
  const styles = useThemedStyles(createStyles);

  return (
    <Screen
      scroll
      contentContainerStyle={styles.content}
      footer={
        <WizardFooter>
          <Button
            label={csvPreviewCopy.backLabel}
            variant="secondary"
            onPress={() => router.back()}
            style={styles.action}
          />
          <Button
            label={csvPreviewCopy.importLabel}
            onPress={() => router.push("/settings/csv-import/summary")}
            style={styles.action}
          />
        </WizardFooter>
      }
    >
      <View>
        <ScreenHeader title={csvPreviewCopy.title} onBack={() => router.back()} />
        <StepIndicator step={3} />
        <AppText variant="caption" color="textSecondary" style={styles.caption}>
          {csvPreviewCopy.caption}
        </AppText>
      </View>

      <PreviewTable header={csvPreviewHeader} rows={csvPreviewRows} />
    </Screen>
  );
}
