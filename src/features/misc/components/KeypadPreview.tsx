import { View } from "react-native";
import { Backspace } from "phosphor-react-native";

import { AppText } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import type { KeypadAppearance } from "./keypadAppearance";
import { createStyles } from "./KeypadPreview.styles";

type PreviewKeyProps = {
  value: string;
  appearance: KeypadAppearance;
  wide?: boolean;
};

/** A single key, drawn in the shades the preferences resolve to. */
function PreviewKey({ value, appearance, wide = false }: PreviewKeyProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View
      style={[
        styles.key,
        wide ? styles.gridKey : styles.operatorKey,
        { height: appearance.keyHeight, backgroundColor: appearance.button },
      ]}
    >
      {value === "backspace" ? (
        <Backspace size={theme.iconSize.md} color={appearance.text} weight="bold" />
      ) : (
        <AppText variant="title" tint={appearance.text}>
          {value}
        </AppText>
      )}
    </View>
  );
}

type KeypadPreviewProps = {
  keys: readonly string[];
  operators: readonly string[];
  appearance: KeypadAppearance;
};

/** Non-interactive replica of the in-app numeric pad, at its current settings. */
export function KeypadPreview({ keys, operators, appearance }: KeypadPreviewProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={[styles.root, { backgroundColor: appearance.background }]}>
      <View style={styles.grid}>
        {keys.map((key) => (
          <PreviewKey key={key} value={key} appearance={appearance} wide />
        ))}
      </View>

      <View style={styles.column}>
        {operators.map((operator) => (
          <PreviewKey key={operator} value={operator} appearance={appearance} />
        ))}
      </View>
    </View>
  );
}
