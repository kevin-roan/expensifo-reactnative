import { View } from "react-native";
import { ArrowsDownUp, Backspace, CaretDown, Gear } from "phosphor-react-native";

import { AppText } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import type { KeypadAppearance } from "./keypadAppearance";
import { createStyles } from "./KeypadPreview.styles";

/** Keys the pad draws as a glyph rather than as a character. */
const GLYPHS = {
  backspace: Backspace,
  sign: ArrowsDownUp,
  gear: Gear,
  dismiss: CaretDown,
} as const;

export type KeypadPreviewKey = string;

type PreviewKeyProps = {
  value: KeypadPreviewKey;
  appearance: KeypadAppearance;
  wide?: boolean;
  /** The dismiss key spans the two rows it faces, as it does on the real pad. */
  tall?: boolean;
  inverse?: boolean;
};

/** A single key, drawn in the shades the preferences resolve to. */
function PreviewKey({
  value,
  appearance,
  wide = false,
  tall = false,
  inverse = false,
}: PreviewKeyProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const Glyph = GLYPHS[value as keyof typeof GLYPHS];
  const tint = inverse ? theme.colors.inverseText : appearance.text;

  return (
    <View
      style={[
        styles.key,
        wide ? styles.gridKey : styles.utilityKey,
        {
          height: tall
            ? appearance.keyHeight * 2 + theme.spacing.sm
            : appearance.keyHeight,
          backgroundColor: inverse ? theme.colors.inverseSurface : appearance.button,
        },
        inverse && styles.keyInverse,
      ]}
    >
      {Glyph ? (
        <Glyph size={theme.iconSize.md} color={tint} weight="bold" />
      ) : (
        <AppText variant="title" tint={tint}>
          {value}
        </AppText>
      )}
    </View>
  );
}

type KeypadPreviewProps = {
  /** The twelve grid keys, in reading order. */
  keys: readonly KeypadPreviewKey[];
  /** The right-hand utility column, top to bottom; the last key is the tall one. */
  utilities: readonly KeypadPreviewKey[];
  appearance: KeypadAppearance;
};

/** Non-interactive replica of the in-app numeric pad, at its current settings. */
export function KeypadPreview({ keys, utilities, appearance }: KeypadPreviewProps) {
  const styles = useThemedStyles(createStyles);
  const last = utilities.length - 1;

  return (
    <View style={[styles.root, { backgroundColor: appearance.background }]}>
      <View style={styles.grid}>
        {keys.map((key) => (
          <PreviewKey key={key} value={key} appearance={appearance} wide />
        ))}
      </View>

      <View style={styles.column}>
        {utilities.map((key, index) => (
          <PreviewKey
            key={key}
            value={key}
            appearance={appearance}
            tall={index === last}
            inverse={index === last}
          />
        ))}
      </View>
    </View>
  );
}
