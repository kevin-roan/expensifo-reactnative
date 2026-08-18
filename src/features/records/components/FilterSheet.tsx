import { useState } from "react";
import { ScrollView, View } from "react-native";

import { BottomSheet, Button } from "@/components/ui";
import { useSeedOnOpen } from "@/hooks/useSeededState";
import { useThemedStyles } from "@/theme";

import { emptyFilters, type RecordFilterState } from "../hooks/useRecordsFilters";
import type { CategoryFilterOption } from "../types";
import { FilterChipRow } from "./FilterChipRow";
import { createStyles } from "./FilterSheet.styles";
import { LogicSwitchRow } from "./LogicSwitchRow";

type FilterSheetProps = {
  visible: boolean;
  /** The categories present in the loaded records, as the reference lists them. */
  categories: CategoryFilterOption[];
  tags: string[];
  value: RecordFilterState;
  onApply: (next: RecordFilterState) => void;
  onClose: () => void;
};

const toggle = <T,>(list: T[], item: T, same: (a: T, b: T) => boolean): T[] =>
  list.some((candidate) => same(candidate, item))
    ? list.filter((candidate) => !same(candidate, item))
    : [...list, item];

/** Filters the record list by category and by tag, and how the two combine. */
export function FilterSheet({
  visible,
  categories,
  tags,
  value,
  onApply,
  onClose,
}: FilterSheetProps) {
  const styles = useThemedStyles(createStyles);
  const [draft, setDraft] = useState<RecordFilterState>(value);

  // The sheet edits a draft so a cancelled edit leaves the list untouched.
  useSeedOnOpen(visible, () => setDraft(value));

  const optionsOf = (kind: CategoryFilterOption["kind"]) =>
    categories
      .filter((category) => category.kind === kind)
      .map((category) => ({ key: category.key, label: category.label }));

  const selectedCategoryKeys = draft.categories.map(
    (category) => `${category.kind}:${category.name}`,
  );

  const toggleCategory = (key: string) => {
    const option = categories.find((candidate) => candidate.key === key);
    if (!option) return;
    setDraft((current) => ({
      ...current,
      categories: toggle(
        current.categories,
        { name: option.name, kind: option.kind },
        (a, b) => a.name === b.name && a.kind === b.kind,
      ),
    }));
  };

  const toggleTag = (tag: string) =>
    setDraft((current) => ({
      ...current,
      tags: toggle(current.tags, tag, (a, b) => a === b),
    }));

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Filters"
      footer={
        <View style={styles.footer}>
          <Button
            label="Clear all"
            variant="ghost"
            onPress={() => {
              onApply(emptyFilters);
              onClose();
            }}
            style={styles.footerButton}
          />
          <Button
            label="Apply"
            variant="primary"
            onPress={() => {
              onApply(draft);
              onClose();
            }}
            style={styles.footerButton}
          />
        </View>
      }
      scrollable={false}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        style={styles.scroll}
      >
        <FilterChipRow
          title="Expense categories"
          options={optionsOf("expense")}
          selectedKeys={selectedCategoryKeys}
          onToggle={toggleCategory}
        />
        <FilterChipRow
          title="Income categories"
          options={optionsOf("income")}
          selectedKeys={selectedCategoryKeys}
          onToggle={toggleCategory}
        />
        <FilterChipRow
          title="Tags"
          options={tags.map((tag) => ({ key: tag, label: tag }))}
          selectedKeys={draft.tags}
          onToggle={toggleTag}
        />

        <LogicSwitchRow
          title="Tags"
          value={draft.tagOrLogic}
          onChange={(next) => setDraft((current) => ({ ...current, tagOrLogic: next }))}
          explanation={
            draft.tagOrLogic
              ? "Show records that have any of the selected tags"
              : "Show records that have all selected tags"
          }
        />
        <LogicSwitchRow
          title="Categories vs tags"
          value={draft.categoryTagOrLogic}
          onChange={(next) =>
            setDraft((current) => ({ ...current, categoryTagOrLogic: next }))
          }
          explanation={
            draft.categoryTagOrLogic
              ? "Records matching categories or tags"
              : "Records must match categories and tags"
          }
        />
      </ScrollView>
    </BottomSheet>
  );
}
