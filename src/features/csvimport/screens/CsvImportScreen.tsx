import { View } from "react-native";
import { router } from "expo-router";

import { AppText, Button, Screen, ScreenHeader, TextField } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { NoticeBanner } from "../components/NoticeBanner";
import { StepIndicator } from "../components/StepIndicator";
import { WizardFooter } from "../components/WizardFooter";
import { useCsvSource } from "../hooks/useCsvSource";
import { createStyles } from "./CsvImportScreen.styles";

/**
 * Step one — the source. The app ships without a file picker or clipboard
 * access, so the CSV arrives as text the user pastes into the box.
 */
export function CsvImportScreen() {
  const styles = useThemedStyles(createStyles);
  const { text, error, setText, clear, submit } = useCsvSource();

  return (
    <Screen
      scroll
      contentContainerStyle={styles.content}
      footer={
        <WizardFooter>
          {text === "" ? null : (
            <Button
              label="Clear"
              variant="secondary"
              onPress={clear}
              style={styles.action}
            />
          )}
          <Button label="Continue" onPress={submit} style={styles.action} />
        </WizardFooter>
      }
    >
      <View>
        <ScreenHeader title="Import from CSV" onBack={() => router.back()} />
        <StepIndicator step={1} />
      </View>

      <View style={styles.block}>
        <AppText variant="body" color="textSecondary">
          Paste the contents of a CSV file below. The first line is read as the
          column headers, and the separator is detected automatically.
        </AppText>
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
