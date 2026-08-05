import { View } from "react-native";
import {
  CalendarBlank,
  CalendarSlash,
  CalendarStar,
  CalendarX,
  type Icon,
} from "phosphor-react-native";

import { BottomSheet, ListRow } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./PeriodSheet.styles";

/** Which picker the user asked for. */
export type PeriodChoice = "month" | "year" | "range" | "reset";

type PeriodSheetProps = {
  visible: boolean;
  /** Offers "Reset to default dates" only once a period was picked by hand. */
  canReset: boolean;
  onChoose: (choice: PeriodChoice) => void;
  onClose: () => void;
};

/** "Shows records per" — the reference's period dialog. */
export function PeriodSheet({ visible, canReset, onChoose, onClose }: PeriodSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const glyph = (Glyph: Icon) => (
    <View style={styles.glyph}>
      <Glyph size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
    </View>
  );

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Shows records per">
      <View>
        <ListRow
          title="Month"
          left={glyph(CalendarBlank)}
          showChevron
          onPress={() => onChoose("month")}
        />
        <ListRow
          title="Year"
          left={glyph(CalendarStar)}
          showChevron
          onPress={() => onChoose("year")}
        />
        <ListRow
          title="Date range"
          left={glyph(CalendarSlash)}
          showChevron
          onPress={() => onChoose("range")}
        />
        {canReset ? (
          <ListRow
            title="Reset to default dates"
            left={glyph(CalendarX)}
            onPress={() => onChoose("reset")}
          />
        ) : null}
      </View>
    </BottomSheet>
  );
}
