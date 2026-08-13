import { Pressable, TextInput, View } from "react-native";

import { AppText } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { editorCopy } from "../copy";
import type { AmountInput } from "../hooks/useAmountInput";
import { createStyles } from "./AmountHero.styles";

type AmountHeroProps = {
  /** Derived from the category kind — never typed by the user. */
  sign: "-" | "+";
  amount: AmountInput;
  /**
   * Which keyboard drives the figure. `null` means the in-app keypad does, so
   * the hero renders as a display with a drawn caret instead of an input.
   */
  keyboard: "phone-pad" | "numeric" | null;
  /** False in the read-only view of a projected future record. */
  editable?: boolean;
  /** Brings the dismissed keypad back; the figure is the way back to it. */
  onPress?: () => void;
};

/**
 * The amount, as the editor's hero — one frame whatever drives it.
 *
 * The keyboard preference used to change the shape of this screen: the in-app
 * keypad got a 42pt hero, the system keyboard got an ordinary text field, and
 * the two barely looked like the same product. The frame is now fixed — sign
 * and figure — and only what sits in the figure's slot changes.
 *
 * Sign and figure are one mono line on one baseline, the sign one step down
 * and secondary in colour: it is read as part of the amount rather than as a
 * footnote beside it, and no box or family break interrupts it.
 */
export function AmountHero({
  sign,
  amount,
  keyboard,
  editable = true,
  onPress,
}: AmountHeroProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const empty = amount.text.length === 0;

  return (
    <Pressable
      style={styles.hero}
      disabled={onPress === undefined}
      onPress={onPress}
      accessibilityRole={onPress === undefined ? undefined : "button"}
      accessibilityLabel={`${editorCopy.amountLabel} ${sign}${amount.text}`}
    >
      <View style={styles.figures}>
        <AppText variant="amountHeroSymbol" color="textSecondary">
          {sign}
        </AppText>
        {keyboard === null ? (
          <>
            <AppText
              variant="amountHero"
              color={empty ? "textTertiary" : "text"}
              numberOfLines={1}
              // A long amount in mono shrinks rather than clipping or wrapping.
              adjustsFontSizeToFit
              minimumFontScale={0.5}
              style={styles.figure}
            >
              {empty ? editorCopy.amountPlaceholder : amount.text}
            </AppText>
            {editable ? <View style={styles.caret} /> : null}
          </>
        ) : (
          <TextInput
            value={amount.text}
            onChangeText={amount.setText}
            onBlur={amount.submit}
            editable={editable}
            keyboardType={keyboard}
            placeholder={editorCopy.amountPlaceholder}
            placeholderTextColor={theme.colors.textTertiary}
            // The keypad's drawn caret is the accent, so the system field's is
            // too: switching keyboards must not repaint the hero.
            selectionColor={theme.colors.accent}
            cursorColor={theme.colors.accent}
            style={[theme.typography.amountHero, styles.input]}
          />
        )}
      </View>
    </Pressable>
  );
}
