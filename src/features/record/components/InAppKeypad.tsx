import { Pressable, View } from "react-native";
import { Backspace } from "phosphor-react-native";

import { AppText } from "@/components/ui";
import { keypadKeys, keypadOperators } from "@/placeholders/transactions";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./InAppKeypad.styles";

/** Purely visual 4x3 numeric pad with an operator column. */
export function InAppKeypad() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {keypadKeys.map((key) => (
          <Pressable
            key={key}
            style={({ pressed }) => [styles.key, pressed && styles.pressed]}
          >
            {key === "backspace" ? (
              <Backspace
                size={theme.iconSize.md}
                color={theme.colors.icon}
                weight="bold"
              />
            ) : (
              <AppText variant="h3">{key}</AppText>
            )}
          </Pressable>
        ))}
      </View>
      <View style={styles.operatorColumn}>
        {keypadOperators.map((operator) => (
          <Pressable
            key={operator}
            style={({ pressed }) => [styles.operatorKey, pressed && styles.pressed]}
          >
            <AppText variant="title" color="textSecondary">
              {operator}
            </AppText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
