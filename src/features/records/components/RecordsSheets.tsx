import { ActionSheet } from "@/components/ui";

import type { RecordsScreenModel } from "../hooks/useRecordsScreen";
import type { RecordsSheets as SheetsController } from "../hooks/useRecordsSheets";
import { DateRangeSheet } from "./DateRangeSheet";
import { FilterSheet } from "./FilterSheet";
import { MonthYearSheet } from "./MonthYearSheet";
import { PeriodSheet, type PeriodChoice } from "./PeriodSheet";

type RecordsSheetsProps = {
  model: RecordsScreenModel;
  sheets: SheetsController;
};

/** Every modal the home tab owns, wired to the screen model. */
export function RecordsSheets({ model, sheets }: RecordsSheetsProps) {
  const { period, filters, selection } = model;

  const choosePeriod = (choice: PeriodChoice) => {
    if (choice === "reset") {
      period.reset();
      sheets.close();
      return;
    }
    sheets.show(choice);
  };

  const applyInterval = (interval: { from: Date; to: Date }) => {
    period.setCustom(interval);
    sheets.close();
  };

  return (
    <>
      <PeriodSheet
        visible={sheets.isOpen("period")}
        canReset={period.isCustom}
        onChoose={choosePeriod}
        onClose={sheets.close}
      />

      <MonthYearSheet
        visible={sheets.isOpen("month") || sheets.isOpen("year")}
        mode={sheets.isOpen("year") ? "year" : "month"}
        anchor={period.interval.from}
        onSelect={applyInterval}
        onClose={sheets.close}
      />

      <DateRangeSheet
        visible={sheets.isOpen("range")}
        anchor={period.interval}
        onSelect={applyInterval}
        onClose={sheets.close}
      />

      <FilterSheet
        visible={sheets.isOpen("filter")}
        categories={model.categoryOptions}
        tags={model.tagOptions}
        value={filters.filters}
        onApply={filters.applyFilters}
        onClose={sheets.close}
      />

      <ActionSheet
        visible={sheets.isOpen("selectionMenu")}
        title="Selected records"
        onClose={sheets.close}
        actions={[
          {
            key: "selectAll",
            label: "Select all",
            onPress: () => selection.selectAll(model.selectableIds),
          },
          {
            key: "duplicate",
            label: "Duplicate",
            onPress: () => void selection.duplicateSelected(),
          },
        ]}
      />
    </>
  );
}
