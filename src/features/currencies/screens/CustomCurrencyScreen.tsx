import { View } from "react-native";
import { router } from "expo-router";

import { AppText, Button, Screen, ScreenHeader, TextField } from "@/components/ui";
import { useThemedStyles } from "@/theme";
import { useCustomCurrencyScreen } from "../hooks/useCustomCurrencyScreen";
import { createStyles } from "./CustomCurrencyScreen.styles";

/** Form defining a currency the catalogue does not carry. */
export function CustomCurrencyScreen() {
  const styles = useThemedStyles(createStyles);
  const screen = useCustomCurrencyScreen();

  return (
    <Screen
      scroll
      contentContainerStyle={styles.content}
      footer={
        <View style={styles.footer}>
          <Button
            label="Save currency"
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => {
              void screen.submit();
            }}
          />
        </View>
      }
    >
      <ScreenHeader centered title="Custom currency" onBack={() => router.back()} />

      <AppText variant="body" color="textSecondary">
        Define your own code. It is added to your currencies at a rate of 1, which you can
        change afterwards.
      </AppText>

      <View style={styles.fields}>
        <View style={styles.grid}>
          <TextField
            containerStyle={styles.gridItem}
            label="Code"
            placeholder="MYC"
            value={screen.code}
            onChangeText={screen.changeCode}
            helperText={screen.codeError ?? undefined}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={8}
          />
          <TextField
            containerStyle={styles.gridItem}
            label="Symbol (optional)"
            placeholder="M"
            value={screen.symbol}
            onChangeText={screen.setSymbol}
            autoCorrect={false}
            maxLength={4}
          />
        </View>

        <TextField
          label="Name"
          placeholder="My Currency"
          value={screen.name}
          onChangeText={screen.changeName}
          helperText={screen.nameError ?? undefined}
        />
      </View>
    </Screen>
  );
}
