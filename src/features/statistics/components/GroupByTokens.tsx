import { Fragment } from "react";
import { Pressable, View } from "react-native";

import { AppText } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import type { GroupBy } from "../types";
import { createStyles } from "./GroupByTokens.styles";

type GroupByTokensProps = {
  value: GroupBy;
  onChange: (next: GroupBy) => void;
  /** Distinct tags in the current selection — shown in the Tags token. */
  tagCount: number;
  /** Hidden on the drill-down of a category, which has nothing to group by. */
  hideCategories?: boolean;
  /** Hidden on the drill-down of a tag. */
  hideTags?: boolean;
};

/**
 * The Categories / Tags / Records tokens the reference renders under the chart.
 * Group-by is a control INSIDE a tab, never a tab of its own.
 */
export function GroupByTokens({
  value,
  onChange,
  tagCount,
  hideCategories = false,
  hideTags = false,
}: GroupByTokensProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const tokens: { key: GroupBy; label: string; enabled: boolean }[] = [];
  // Drill-downs lead with Records — the grouping they open on — exactly as
  // the reference orders its detail-view tokens.
  const isDetailView = hideCategories || hideTags;
  if (isDetailView) {
    tokens.push({ key: "records", label: "Records", enabled: true });
  }
  if (!hideCategories) {
    tokens.push({ key: "category", label: "Categories", enabled: true });
  }
  if (!hideTags) {
    tokens.push({ key: "tag", label: `Tags (${tagCount})`, enabled: tagCount > 0 });
  }
  if (!isDetailView) {
    tokens.push({ key: "records", label: "Records", enabled: true });
  }

  return (
    <View style={styles.row}>
      {tokens.map((token, index) => {
        const selected = token.key === value;
        return (
          <Fragment key={token.key}>
            {index > 0 ? (
              <AppText variant="body" color="textTertiary">
                /
              </AppText>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected, disabled: !token.enabled }}
              disabled={!token.enabled}
              hitSlop={theme.layout.hitSlop}
              onPress={() => onChange(token.key)}
              style={({ pressed }) => [pressed && styles.pressed]}
            >
              <AppText
                variant={selected ? "bodyStrong" : "body"}
                color={selected ? "text" : token.enabled ? "textSecondary" : "textDisabled"}
              >
                {token.label}
              </AppText>
            </Pressable>
          </Fragment>
        );
      })}
    </View>
  );
}
