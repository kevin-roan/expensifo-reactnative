import { View } from "react-native";
import { router } from "expo-router";

import {
  AmountText,
  AppText,
  Button,
  Screen,
  ScreenHeader,
  Surface,
  TextField,
} from "@/components/ui";
import { customCurrencyCopy } from "@/placeholders/currencies";
import { useThemedStyles } from "@/theme";
import { createStyles } from "./CustomCurrencyScreen.styles";

/** Form defining a custom currency. */
export function CustomCurrencyScreen() {
  const styles = useThemedStyles(createStyles);

  return (
    <Screen
      scroll
      contentContainerStyle={styles.content}
      footer={
        <View style={styles.footer}>
          <Button
            label={customCurrencyCopy.submitLabel}
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => router.back()}
          />
        </View>
      }
    >
      <ScreenHeader centered title={customCurrencyCopy.title} onBack={() => router.back()} />

      <AppText variant="body" color="textSecondary">
        {customCurrencyCopy.intro}
      </AppText>

      <View style={styles.grid}>
        <TextField
          containerStyle={styles.gridItem}
          label={customCurrencyCopy.codeLabel}
          placeholder={customCurrencyCopy.codePlaceholder}
          helperText={customCurrencyCopy.codeHelper}
          autoCapitalize="characters"
          maxLength={3}
        />
        <TextField
          containerStyle={styles.gridItem}
          label={customCurrencyCopy.symbolLabel}
          placeholder={customCurrencyCopy.symbolPlaceholder}
          maxLength={4}
        />
      </View>

      <TextField
        label={customCurrencyCopy.nameLabel}
        placeholder={customCurrencyCopy.namePlaceholder}
      />

      <TextField
        label={customCurrencyCopy.rateLabel}
        placeholder={customCurrencyCopy.ratePlaceholder}
        helperText={customCurrencyCopy.rateHelper}
        keyboardType="decimal-pad"
      />

      <View style={styles.preview}>
        <AppText variant="overline" color="textTertiary">
          {customCurrencyCopy.previewTitle}
        </AppText>
        <Surface radiusKey="lg">
          <View style={styles.previewInner}>
            <AmountText value={customCurrencyCopy.previewAmountLabel} variant="display" />
            <AppText variant="caption" color="textSecondary">
              {customCurrencyCopy.previewCaption}
            </AppText>
          </View>
        </Surface>
      </View>
    </Screen>
  );
}
