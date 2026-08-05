import { Pressable, View } from "react-native";
import { CalendarX, Repeat, X } from "phosphor-react-native";

import { AppText, Divider, IconButton } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { editorCopy } from "../copy";
import { createStyles } from "./RecordFields.styles";

type RecurrenceRowsProps = {
  periodLabel: string;
  endDateLabel: string;
  hasPeriod: boolean;
  hasEndDate: boolean;
  /** A record that already exists cannot become — or stop being — recurring. */
  editable: boolean;
  onPressPeriod: () => void;
  onClearPeriod: () => void;
  onPressEndDate: () => void;
  onClearEndDate: () => void;
};

/** The repeat period and, once one is set, the optional end date. */
export function RecurrenceRows({
  periodLabel,
  endDateLabel,
  hasPeriod,
  hasEndDate,
  editable,
  onPressPeriod,
  onClearPeriod,
  onPressEndDate,
  onClearEndDate,
}: RecurrenceRowsProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View>
      <View style={styles.row}>
        <View style={styles.leading}>
          <Repeat size={theme.iconSize.md} color={theme.colors.icon} />
        </View>
        <Pressable
          disabled={!editable}
          onPress={onPressPeriod}
          style={({ pressed }) => [styles.half, pressed && styles.pressed]}
        >
          <AppText variant="caption" color="textTertiary">
            {editorCopy.repeatLabel}
          </AppText>
          <AppText
            variant="bodyMedium"
            color={hasPeriod ? "text" : "textTertiary"}
            numberOfLines={1}
          >
            {periodLabel}
          </AppText>
        </Pressable>
        {hasPeriod && editable ? (
          <IconButton variant="plain" size="sm" onPress={onClearPeriod}>
            <X size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
          </IconButton>
        ) : null}
      </View>

      {hasPeriod ? (
        <>
          <Divider />
          <View style={styles.row}>
            <View style={styles.leading}>
              <CalendarX size={theme.iconSize.md} color={theme.colors.icon} />
            </View>
            <Pressable
              disabled={!editable}
              onPress={onPressEndDate}
              style={({ pressed }) => [styles.half, pressed && styles.pressed]}
            >
              <AppText variant="caption" color="textTertiary">
                {editorCopy.endDateLabel}
              </AppText>
              <AppText
                variant="bodyMedium"
                color={hasEndDate ? "text" : "textTertiary"}
                numberOfLines={1}
              >
                {endDateLabel}
              </AppText>
            </Pressable>
            {hasEndDate && editable ? (
              <IconButton variant="plain" size="sm" onPress={onClearEndDate}>
                <X size={theme.iconSize.sm} color={theme.colors.icon} weight="bold" />
              </IconButton>
            ) : null}
          </View>
        </>
      ) : null}
    </View>
  );
}
