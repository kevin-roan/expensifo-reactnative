import { View } from "react-native";
import { router } from "expo-router";

import { AppText, Button, Screen, TextField } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { FileSourceRow } from "../components/FileSourceRow";
import { NoticeBanner } from "../components/NoticeBanner";
import { WizardFooter } from "../components/WizardFooter";
import { WizardStepHeader } from "../components/WizardStepHeader";
import { useCsvSource } from "../hooks/useCsvSource";
import { createStyles } from "./CsvImportScreen.styles";

/**
 * Step one — the source. The CSV arrives either as a file chosen from the
 * device or as text pasted into the box; choosing a file fills the box too, so
 * the two paths converge before anything is parsed.
 */
export function CsvImportScreen() {
  const styles = useThemedStyles(createStyles);
  const { text, error, fileName, picking, setText, pickFile, submit } = useCsvSource();

  return (
    <Screen
      scroll
      contentContainerStyle={styles.content}
      footer={
        <WizardFooter>
          <Button label="Continue" onPress={submit} style={styles.action} />
        </WizardFooter>
      }
    >
      <WizardStepHeader title="Import from CSV" step={1} onBack={() => router.back()} />

      <View style={styles.block}>
        <AppText variant="body" color="textSecondary">
          Choose a CSV file from your device, or paste its contents below. The
          first line is read as the column headers, and the separator is
          detected automatically.
        </AppText>

        <FileSourceRow fileName={fileName} busy={picking} onPress={pickFile} />

        <TextField
          label="CSV text"
          value={text}
          onChangeText={setText}
          placeholder={"date,amount,category\n2026-01-15,-12.40,Groceries"}
          multiline
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.paste}
        />
        {error === null ? null : <NoticeBanner tone="alert" messages={error} />}
      </View>
    </Screen>
  );
}
