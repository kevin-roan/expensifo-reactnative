import { ScrollView, View } from "react-native";
import { router } from "expo-router";

import { Button, Screen, ScreenHeader } from "@/components/ui";
import { useThemedStyles } from "@/theme";
import { CurrencyPickerList } from "../components/CurrencyPickerList";
import { RateForm } from "../components/RateForm";
import { useAddCurrencyScreen } from "../hooks/useAddCurrencyScreen";
import { createStyles } from "./AddCurrencyScreen.styles";

/**
 * Two steps in one route: pick a currency from the catalogue, then price it
 * against the main currency. Opening with a `code` parameter edits an existing
 * currency and starts on the second step.
 */
export function AddCurrencyScreen() {
  const styles = useThemedStyles(createStyles);
  const screen = useAddCurrencyScreen();

  const onBack =
    screen.step === "rate" && !screen.isEditing ? screen.clearSelection : () => router.back();

  return (
    <Screen
      scroll={false}
      contentContainerStyle={styles.content}
      footer={
        screen.step === "rate" ? (
          <View style={styles.footer}>
            <Button
              label={screen.isEditing ? "Save rate" : "Add currency"}
              variant="primary"
              size="lg"
              fullWidth
              onPress={() => {
                void screen.submit();
              }}
            />
          </View>
        ) : null
      }
    >
      <ScreenHeader
        centered
        title={screen.isEditing ? "Edit currency" : "Add currency"}
        onBack={onBack}
      />

      {screen.step === "pick" ? (
        <CurrencyPickerList
          items={screen.results}
          query={screen.search}
          onQueryChange={screen.setSearch}
          onSelect={screen.selectCode}
          emptyActionLabel="Add your missing currency"
          onEmptyAction={screen.openCustomCurrency}
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.formContent}
        >
          <RateForm
            code={screen.selected ?? ""}
            name={screen.selectedName}
            symbol={screen.selectedSymbol}
            mainCode={screen.mainCode}
            mainSymbol={screen.mainSymbol}
            rateText={screen.rateText}
            onChangeRate={screen.changeRate}
            error={screen.error}
            decimalDigits={screen.decimalDigits}
            onChangeDigits={screen.setDecimalDigits}
            globalDigits={screen.globalDigits}
            onChangeCurrency={screen.isEditing ? undefined : screen.clearSelection}
          />
        </ScrollView>
      )}
    </Screen>
  );
}
