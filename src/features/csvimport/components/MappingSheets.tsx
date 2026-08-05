import { CSV_FIELD_LABELS } from "@/lib/csv/mapping";

import type { CsvMappingStepState } from "../hooks/useCsvMappingStep";
import { ColumnPickerSheet } from "./ColumnPickerSheet";
import { LoadMappingSheet } from "./LoadMappingSheet";
import { SaveMappingSheet } from "./SaveMappingSheet";

type MappingSheetsProps = {
  state: CsvMappingStepState;
};

/** The three sheets the mapping step can open, kept out of the screen body. */
export function MappingSheets({ state }: MappingSheetsProps) {
  const { savedMappings } = state;

  return (
    <>
      <ColumnPickerSheet
        visible={state.sheet === "column" && state.editingField !== null}
        fieldLabel={
          state.editingField === null ? "" : CSV_FIELD_LABELS[state.editingField]
        }
        headers={state.headers}
        selected={state.editingField === null ? null : state.mapping[state.editingField]}
        sampleOf={state.columnSample}
        onSelect={state.chooseColumn}
        onClose={state.closeSheet}
      />
      <SaveMappingSheet
        visible={state.sheet === "save"}
        name={savedMappings.name}
        onNameChange={savedMappings.setName}
        onSave={() => {
          void savedMappings.save(state.mapping).then(state.closeSheet);
        }}
        onClose={state.closeSheet}
      />
      <LoadMappingSheet
        visible={state.sheet === "load"}
        saved={savedMappings.saved}
        loading={savedMappings.loading}
        onApply={state.applySaved}
        onDelete={(name) => {
          void savedMappings.remove(name);
        }}
        onClose={state.closeSheet}
      />
    </>
  );
}
