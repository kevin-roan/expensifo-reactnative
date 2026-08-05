import { Fragment } from "react";
import { ScrollView, View } from "react-native";
import { router } from "expo-router";

import { Divider, Screen, ScreenHeader } from "@/components/ui";
import { recurringPatterns } from "@/placeholders/settings";
import { recurringScreenCopy } from "@/placeholders/tagsRecurring";
import { useThemedStyles } from "@/theme";

import { PeriodGroupHeader } from "../components/PeriodGroupHeader";
import { RecurringPatternRow } from "../components/RecurringPatternRow";
import { createStyles } from "./RecurringScreen.styles";

/** Recurrent records page: patterns grouped by their period. */
export function RecurringScreen() {
  const styles = useThemedStyles(createStyles);

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <ScreenHeader title={recurringScreenCopy.title} onBack={() => router.back()} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <PeriodGroupHeader
          periodLabel={recurringScreenCopy.monthlyGroupLabel}
          totalLabel={recurringScreenCopy.monthlyGroupTotal}
        />
        <Divider />
        {recurringPatterns.map((pattern, index) => (
          <Fragment key={pattern.id}>
            {index > 0 ? <Divider inset /> : null}
            <RecurringPatternRow
              pattern={pattern}
              onPress={() => router.push(`/record/${pattern.id}`)}
            />
          </Fragment>
        ))}
      </ScrollView>
    </Screen>
  );
}
