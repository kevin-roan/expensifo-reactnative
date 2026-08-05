import { useState } from "react";
import { View } from "react-native";
import { Check } from "phosphor-react-native";

import { BottomSheet, Button, CheckRow, Divider, ListRow } from "@/components/ui";
import type { CategorySortOption } from "@/db/repositories/categories";
import { useSeedOnChange, useSeedOnOpen } from "@/hooks/useSeededState";
import { useTheme, useThemedStyles } from "@/theme";

import { SORT_CHOICES } from "../types";
import { createStyles } from "./SortSheet.styles";

type SortSheetProps = {
  visible: boolean;
  /** The ordering currently applied to the list. */
  selected: CategorySortOption;
  /** The ordering stored as the user's default; ticks the checkbox. */
  storedDefault: CategorySortOption;
  onClose: () => void;
  onApply: (option: CategorySortOption, makeDefault: boolean) => void;
};

/** "Order by" sheet: pick an ordering, optionally make it the default, apply. */
export function SortSheet({
  visible,
  selected,
  storedDefault,
  onClose,
  onApply,
}: SortSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const [pending, setPending] = useState<CategorySortOption>(selected);
  const [makeDefault, setMakeDefault] = useState(selected === storedDefault);

  // Reopening the sheet starts again from what the list is actually showing.
  useSeedOnOpen(visible, () => setPending(selected));

  /**
   * The box starts ticked whenever the pending option already IS the default —
   * it is then a plain toggle, so a tap can always turn it off again.
   */
  useSeedOnChange(`${pending}|${storedDefault}`, () =>
    setMakeDefault(pending === storedDefault),
  );

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Order by">
      <CheckRow
        label="Make it default"
        checked={makeDefault}
        onToggle={() => setMakeDefault((current) => !current)}
      />
      <Divider />
      <View style={styles.list}>
        {SORT_CHOICES.map((choice) => (
          <ListRow
            key={choice.option}
            title={choice.label}
            onPress={() => setPending(choice.option)}
            right={
              choice.option === pending ? (
                <Check size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
              ) : undefined
            }
          />
        ))}
      </View>
      <Button
        label="Apply"
        fullWidth
        onPress={() => {
          onApply(pending, makeDefault);
          onClose();
        }}
      />
    </BottomSheet>
  );
}
