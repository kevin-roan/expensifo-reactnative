import { ActivityIndicator, View } from "react-native";

import { AppText, EmptyState } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./RecordsPlaceholder.styles";

type RecordsPlaceholderProps = {
  loading: boolean;
  /** Set when the period could not be read at all. */
  error?: Error | null;
  onRetry?: () => void;
};

/**
 * What the list shows instead of rows. Both states sit on the screen gutter and
 * start at the same `sectionGap` under the header that the first day group
 * would, so nothing jumps as the records arrive.
 */
export function RecordsPlaceholder({
  loading,
  error = null,
  onRetry,
}: RecordsPlaceholderProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  // An unreadable database and an empty period look identical once the list is
  // blank, and only one of them is the user's fault.
  if (error !== null) {
    return (
      <View style={styles.wrapper}>
        <EmptyState
          icon="other"
          title="Records could not be loaded"
          description={error.message || "The database could not be read."}
          actionLabel={onRetry ? "Try again" : undefined}
          onActionPress={onRetry}
          style={styles.empty}
        />
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.wrapper}>
        <ActivityIndicator color={theme.colors.icon} />
        <AppText variant="overline" color="textTertiary" align="center">
          Loading records
        </AppText>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <EmptyState
        icon="note"
        title="No entries yet"
        description="Records you add in this period show up here."
        style={styles.empty}
      />
    </View>
  );
}
