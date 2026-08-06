import { Pressable, View } from "react-native";
import { CaretLeft } from "phosphor-react-native";

import { AppText, Button, IconButton, Screen } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { CurrencyStep } from "../components/CurrencyStep";
import { ReadyStep } from "../components/ReadyStep";
import { StepIndicator } from "../components/StepIndicator";
import { WalletStep } from "../components/WalletStep";
import { WelcomeStep } from "../components/WelcomeStep";
import { useOnboardingFlow } from "../hooks/useOnboardingFlow";
import { createStyles } from "./OnboardingScreen.styles";

/**
 * The first run, as one screen with four steps.
 *
 * The chrome never moves: the step indicator sits in a fixed-height header
 * between a back slot and a skip slot, and the primary action is pinned in a
 * footer whose padding is identical on all four steps, so the button does not
 * jump as the body changes. Skipping lives in the header for the same reason —
 * a second button in the footer would shift the first one.
 */
export function OnboardingScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const flow = useOnboardingFlow();

  const footer = (
    <View style={styles.footer}>
      <Button
        label={flow.primaryLabel}
        variant="primary"
        size="lg"
        fullWidth
        loading={flow.busy}
        onPress={flow.primary}
      />
    </View>
  );

  return (
    <Screen contentContainerStyle={styles.content} footer={footer}>
      <View style={styles.header}>
        <View style={styles.slot}>
          {flow.canGoBack ? (
            <IconButton variant="surface" onPress={flow.back}>
              <CaretLeft size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
            </IconButton>
          ) : null}
        </View>

        <StepIndicator total={flow.stepCount} current={flow.stepIndex} />

        <View style={[styles.slot, styles.slotEnd]}>
          {flow.canSkip ? (
            <Pressable
              onPress={flow.skip}
              hitSlop={theme.layout.hitSlop}
              style={({ pressed }) => [styles.skip, pressed && styles.pressed]}
            >
              <AppText variant="labelStrong" color="textSecondary">
                Skip
              </AppText>
            </Pressable>
          ) : null}
        </View>
      </View>

      {flow.step === "welcome" ? <WelcomeStep /> : null}

      {flow.step === "currency" ? (
        <CurrencyStep
          items={flow.currency.results}
          query={flow.currency.query}
          onQueryChange={flow.currency.setQuery}
          selectedCode={flow.currency.code}
          onSelect={flow.currency.select}
        />
      ) : null}

      {flow.step === "wallet" ? (
        <WalletStep draft={flow.wallet} currencyCode={flow.currency.code} />
      ) : null}

      {flow.step === "ready" ? (
        <ReadyStep
          currencyLabel={flow.summary.currencyLabel}
          walletLabel={flow.summary.walletLabel}
        />
      ) : null}
    </Screen>
  );
}
