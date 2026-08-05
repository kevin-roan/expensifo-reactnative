import type { ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./WizardFooter.styles";

type WizardFooterProps = {
  children: ReactNode;
  /** Stack the actions vertically instead of side by side. */
  stacked?: boolean;
};

/** Fixed action bar pinned to the bottom of every wizard step. */
export function WizardFooter({ children, stacked = false }: WizardFooterProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        stacked && { flexDirection: "column", alignItems: "stretch" },
        { paddingBottom: insets.bottom + theme.spacing.md },
      ]}
    >
      {children}
    </View>
  );
}
