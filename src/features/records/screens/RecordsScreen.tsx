import { useState } from "react";
import { ScrollView, View } from "react-native";
import { router } from "expo-router";

import { FloatingAddButton, Screen } from "@/components/ui";
import { recordMonthOptions, recordPeriodSummary } from "@/placeholders/records";
import { transactionGroups } from "@/placeholders/transactions";
import { useThemedStyles } from "@/theme";
import { DatePickerStrip } from "../components/DatePickerStrip";
import { DayGroupHeader } from "../components/DayGroupHeader";
import { DaySummaryCard } from "../components/DaySummaryCard";
import { FilterSheet } from "../components/FilterSheet";
import { RecordListItem } from "../components/RecordListItem";
import { RecordsAppBar } from "../components/RecordsAppBar";
import { SearchAppBar } from "../components/SearchAppBar";
import { createStyles } from "./RecordsScreen.styles";

/** Home tab — day-grouped record list, matching the reference records page. */
export function RecordsScreen() {
  const styles = useThemedStyles(createStyles);
  const [searchVisible, setSearchVisible] = useState(false);
  const [filtersVisible, setFiltersVisible] = useState(false);

  return (
    <Screen>
      {searchVisible ? (
        <SearchAppBar onCancel={() => setSearchVisible(false)} />
      ) : (
        <RecordsAppBar
          title="Home"
          subtitle={recordPeriodSummary.periodLabel}
          onSearchPress={() => setSearchVisible(true)}
          onStatisticsPress={() => router.push("/statistics")}
          onFilterPress={() => setFiltersVisible(true)}
        />
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      >
        <View style={styles.listHeader}>
          <DatePickerStrip options={recordMonthOptions} selectedKey="2023-07" />
          <DaySummaryCard
            periodLabel={recordPeriodSummary.periodLabel}
            captionLabel={recordPeriodSummary.captionLabel}
            incomeLabel={recordPeriodSummary.incomeLabel}
            expenseLabel={recordPeriodSummary.expenseLabel}
            balanceLabel={recordPeriodSummary.balanceLabel}
          />
        </View>

        {transactionGroups.map((group) => (
          <View key={group.key}>
            <DayGroupHeader dateLabel={group.dateLabel} totalLabel={group.totalLabel} />
            {group.transactions.map((transaction) => (
              <RecordListItem
                key={transaction.id}
                transaction={transaction}
                onPress={() => router.push(`/record/${transaction.id}`)}
              />
            ))}
          </View>
        ))}
      </ScrollView>

      <FloatingAddButton onPress={() => router.push("/record/select-category")} />

      <FilterSheet visible={filtersVisible} onClose={() => setFiltersVisible(false)} />
    </Screen>
  );
}
