import { Pressable, View } from "react-native";
import { Check, Repeat } from "phosphor-react-native";

import { AmountText, AppText, Badge, IconTile } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import type { RecordRowView } from "../types";
import { createStyles } from "./RecordListItem.styles";

type RecordListItemProps = {
  record: RecordRowView;
  selectMode: boolean;
  selected: boolean;
  onPress: () => void;
  onLongPress: () => void;
};

/**
 * One record row: category icon, title, optional note / tags, and the
 * pre-formatted amount. In select mode the icon becomes a checkbox; a projected
 * future occurrence is dimmed, opens read-only and cannot be selected.
 */
export function RecordListItem({
  record,
  selectMode,
  selected,
  onPress,
  onLongPress,
}: RecordListItemProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const leading = selectMode ? (
    <View style={[styles.check, !selected && styles.checkEmpty]}>
      {selected ? (
        <Check size={theme.iconSize.sm} color={theme.colors.onAccent} weight="bold" />
      ) : null}
    </View>
  ) : (
    <IconTile name={record.icon} size="sm" />
  );

  return (
    <Pressable
      onPress={onPress}
      onLongPress={record.isFuture ? undefined : onLongPress}
      style={({ pressed }) => [
        styles.row,
        selected && styles.rowSelected,
        record.isFuture && styles.rowFuture,
        pressed && { opacity: theme.opacity.pressed },
      ]}
    >
      {leading}

      <View style={styles.body}>
        <View style={styles.metaRow}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {record.title}
          </AppText>
          {record.isRecurring ? (
            <Repeat size={theme.iconSize.xs} color={theme.colors.iconMuted} weight="bold" />
          ) : null}
        </View>

        {record.noteLabel ? (
          <AppText variant="caption" color="textSecondary" numberOfLines={record.noteLines}>
            {record.noteLabel}
          </AppText>
        ) : null}

        {record.tags.length > 0 ? (
          <View style={styles.tagRow}>
            {record.tags.map((tag) => (
              <Badge key={tag} label={tag} />
            ))}
          </View>
        ) : null}
      </View>

      <View style={styles.trailing}>
        <View style={styles.amount}>
          <AmountText
            value={record.amountLabel}
            direction={record.direction}
            variant="amount"
          />
        </View>
        <AppText variant="caption" color="textTertiary">
          {record.timeLabel}
        </AppText>
      </View>
    </Pressable>
  );
}
