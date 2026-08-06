import { View } from "react-native";

import { AppText } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./AmountDisplay.styles";

type AmountDisplayProps = {
  /** Derived from the category kind — never typed by the user. */
  sign: "-" | "+";
  currencySymbol: string;
  /** What the amount field holds right now, already formatted. */
  text: string;
  placeholder: string;
  caption: string;
};

/** The big amount the in-app keypad drives. */
export function AmountDisplay({
  sign,
  currencySymbol,
  text,
  placeholder,
  caption,
}: AmountDisplayProps) {
  const styles = useThemedStyles(createStyles);
  const empty = text.length === 0;

  return (
    <View style={styles.container}>
      <View style={styles.amountRow}>
        <View style={styles.signBox}>
          <AppText variant="labelStrong">{sign}</AppText>
        </View>
        <View style={styles.figures}>
          {currencySymbol ? (
            <AppText variant="h2" color="textSecondary">
              {currencySymbol}
            </AppText>
          ) : null}
          <AppText
            variant="amountHero"
            color={empty ? "textTertiary" : "text"}
            numberOfLines={1}
            // A long amount in mono shrinks rather than clipping or wrapping.
            adjustsFontSizeToFit
            minimumFontScale={0.5}
            style={styles.figure}
          >
            {empty ? placeholder : text}
          </AppText>
        </View>
        <View style={styles.caret} />
      </View>
      {caption ? (
        <AppText variant="caption" color="textTertiary" align="center">
          {caption}
        </AppText>
      ) : null}
    </View>
  );
}
