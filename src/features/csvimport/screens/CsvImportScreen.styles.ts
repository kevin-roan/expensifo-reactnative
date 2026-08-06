import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";
import { createWizardStyles } from "./wizardRhythm";

export const createStyles = (theme: Theme) => ({
  ...createWizardStyles(theme),
  ...StyleSheet.create({
    /** Tall enough that a pasted statement is readable while it is edited. */
    paste: {
      minHeight: theme.spacing.giant * 3,
      textAlignVertical: "top",
    },
  }),
});
