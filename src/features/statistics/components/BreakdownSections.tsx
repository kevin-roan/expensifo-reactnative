import { useState } from "react";
import { Pressable, View } from "react-native";
import { CaretDown, CaretRight } from "phosphor-react-native";

import { AmountText, AppText, EmptyState } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import type { BreakdownRow } from "../types";
import { BreakdownCard } from "./BreakdownCard";
import { createStyles } from "./BreakdownSections.styles";

export type BreakdownSection = {
  key: "income" | "expense";
  title: string;
  totalLabel: string;
  rows: BreakdownRow[];
};

type BreakdownSectionsProps = {
  sections: BreakdownSection[];
  emptyTitle: string;
  onSelectRow: (row: BreakdownRow) => void;
  /** Present only while a chart bucket is selected. */
  viewAll?: {
    label: string;
    amountLabel: string;
    onPress: () => void;
  };
};

/**
 * The balance tab's category summary: an Income and an Expenses section, each
 * with a collapsible header carrying the section total — the reference's
 * two-section summary card. When only one section has data its header is
 * hidden and the list reads flat, exactly as the reference collapses it.
 */
export function BreakdownSections({
  sections,
  emptyTitle,
  onSelectRow,
  viewAll,
}: BreakdownSectionsProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const filled = sections.filter((section) => section.rows.length > 0);
  if (filled.length === 0 && !viewAll) {
    return <EmptyState icon="note" title={emptyTitle} />;
  }
  const showHeaders = filled.length > 1;

  return (
    <View style={styles.root}>
      {viewAll ? (
        <BreakdownCard rows={[]} emptyTitle="" onSelectRow={onSelectRow} viewAll={viewAll} />
      ) : null}

      {filled.map((section) => {
        const isCollapsed = collapsed[section.key] === true;
        return (
          <View key={section.key} style={styles.section}>
            {showHeaders ? (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: !isCollapsed }}
                onPress={() =>
                  setCollapsed((current) => ({ ...current, [section.key]: !isCollapsed }))
                }
                style={({ pressed }) => [styles.header, pressed && styles.pressed]}
              >
                {isCollapsed ? (
                  <CaretRight size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
                ) : (
                  <CaretDown size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
                )}
                <AppText variant="h3" style={styles.title}>
                  {section.title}
                </AppText>
                <AmountText value={section.totalLabel} variant="amount" />
              </Pressable>
            ) : null}

            {isCollapsed ? null : (
              <BreakdownCard rows={section.rows} emptyTitle={emptyTitle} onSelectRow={onSelectRow} />
            )}
          </View>
        );
      })}
    </View>
  );
}
