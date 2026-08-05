import { router } from "expo-router";

import { AppText, Screen, ScreenHeader } from "@/components/ui";
import { useThemedStyles } from "@/theme";
import { CurrencyPickerList } from "../components/CurrencyPickerList";
import { useMainCurrencyScreen } from "../hooks/useMainCurrencyScreen";
import { createStyles } from "./MainCurrencyScreen.styles";

/** Single-select list picking the main currency out of the static catalogue. */
export function MainCurrencyScreen() {
  const styles = useThemedStyles(createStyles);
  const screen = useMainCurrencyScreen();

  return (
    <Screen scroll={false} contentContainerStyle={styles.content}>
      <ScreenHeader centered title="Main currency" onBack={() => router.back()} />

      <AppText variant="body" color="textSecondary">
        Your main currency is the reference for every conversion rate. Pick the one you
        use most often.
      </AppText>

      <CurrencyPickerList
        items={screen.results}
        query={screen.search}
        onQueryChange={screen.setSearch}
        selectedCode={screen.selectedCode}
        onSelect={(code) => {
          void screen.select(code);
        }}
      />
    </Screen>
  );
}
