import { useState } from "react";
import { View } from "react-native";
import { Check, ClockCounterClockwise, List, TextAa, TrendUp } from "phosphor-react-native";

import { AppText, BottomSheet, Button, Divider, ListRow, Toggle } from "@/components/ui";
import type { CategorySortOption } from "@/db/repositories/categories";
import { useSeedOnOpen } from "@/hooks/useSeededState";
import { useTheme, useThemedStyles } from "@/theme";

import { editorCopy } from "../copy";
import { createStyles } from "./CategorySortSheet.styles";

type CategorySortSheetProps = {
  visible: boolean;
  /** The order currently applied, pre-selected when the sheet opens. */
  selected: CategorySortOption;
  /** The stored default, which pre-ticks "make it default". */
  defaultOption: CategorySortOption;
  /** Nothing changes until Apply — dismissing keeps the previous order. */
  onApply: (option: CategorySortOption, makeDefault: boolean) => void;
  onClose: () => void;
};

const OPTIONS: readonly { key: CategorySortOption; label: string; icon: typeof List }[] = [
  { key: "lastUsed", label: editorCopy.sortLastUsed, icon: ClockCounterClockwise },
  { key: "alphabetical", label: editorCopy.sortAlphabetical, icon: TextAa },
  { key: "mostUsed", label: editorCopy.sortMostUsed, icon: TrendUp },
  { key: "original", label: editorCopy.sortOriginal, icon: List },
];

/** The reference's "Order by" sheet on the category picker. */
export function CategorySortSheet({
  visible,
  selected,
  defaultOption,
  onApply,
  onClose,
}: CategorySortSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const [pending, setPending] = useState<CategorySortOption>(selected);
  const [makeDefault, setMakeDefault] = useState(false);

  useSeedOnOpen(visible, () => {
    setPending(selected);
    setMakeDefault(false);
  });

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={editorCopy.orderBy}
      footer={
        <Button
          label={editorCopy.apply}
          fullWidth
          size="lg"
          onPress={() => {
            onApply(pending, makeDefault || pending === defaultOption);
            onClose();
          }}
        />
      }
    >
      <View>
        <View style={styles.defaultRow}>
          <AppText variant="bodyMedium">{editorCopy.makeDefault}</AppText>
          <Toggle
            value={makeDefault || pending === defaultOption}
            onValueChange={setMakeDefault}
          />
        </View>
        <Divider />
        {OPTIONS.map(({ key, label, icon: Icon }, index) => (
          <View key={key}>
            {index > 0 ? <Divider /> : null}
            <ListRow
              title={label}
              left={<Icon size={theme.iconSize.md} color={theme.colors.icon} />}
              onPress={() => setPending(key)}
              right={
                pending === key ? (
                  <Check size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
                ) : undefined
              }
            />
          </View>
        ))}
      </View>
    </BottomSheet>
  );
}
