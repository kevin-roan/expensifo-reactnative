import { Pressable, View, type ViewStyle } from "react-native";
import { Backspace } from "phosphor-react-native";

import { AppText } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { createStyles } from "./KeypadPreview.styles";

type PreviewKeyProps = {
  value: string;
  tone: "surface" | "surfaceAlt";
  shapeStyle: ViewStyle;
};

/** A single squircle key. Visual only — the press handler is inert. */
function PreviewKey({ value, tone, shapeStyle }: PreviewKeyProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);


  return (
    <Pressable
      style={({ pressed }) => [
        styles.key,
        shapeStyle,
        { backgroundColor: theme.colors[tone] },
        pressed && { opacity: theme.opacity.pressed },
      ]}
    >
      {value === "backspace" ? (
        <Backspace size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
      ) : (
        <AppText
          variant={tone === "surface" ? "h3" : "title"}
          color={tone === "surface" ? "text" : "textSecondary"}
        >
          {value}
        </AppText>
      )}
    </Pressable>
  );
}

type KeypadPreviewProps = {
  keys: readonly string[];
  operators: readonly string[];
  /** Render the operator column beside the number grid. */
  showOperators?: boolean;
  /** Taller keys, mirroring the "big keys" preference. */
  bigKeys?: boolean;
};

/** Non-interactive visual replica of the in-app numeric pad. */
export function KeypadPreview({
  keys,
  operators,
  showOperators = true,
  bigKeys = false,
}: KeypadPreviewProps) {
  const styles = useThemedStyles(createStyles);
  const keyHeight = bigKeys ? 56 : 44;

  return (
    <View style={styles.root}>
      <View style={styles.grid}>
        {keys.map((key) => (
          <PreviewKey
            key={key}
            value={key}
            tone="surface"
            shapeStyle={{ ...styles.gridKey, height: keyHeight }}
          />
        ))}
      </View>

      {showOperators ? (
        <View style={styles.column}>
          {operators.map((operator) => (
            <PreviewKey
              key={operator}
              value={operator}
              tone="surfaceAlt"
              shapeStyle={{ ...styles.operatorKey, minHeight: keyHeight }}
              />
          ))}
        </View>
      ) : null}
    </View>
  );
}
