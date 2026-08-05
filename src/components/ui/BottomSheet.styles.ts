import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    fill: { flex: 1 },
    scrim: { flex: 1, backgroundColor: theme.colors.overlay },
    sheet: {
      backgroundColor: theme.colors.backgroundElevated,
      borderTopLeftRadius: theme.radius.xxl,
      borderTopRightRadius: theme.radius.xxl,
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.md,
      gap: theme.spacing.lg,
    },
    grabber: {
      width: theme.spacing.huge,
      height: theme.spacing.xs,
      borderRadius: theme.radius.pill,
      alignSelf: "center",
      backgroundColor: theme.colors.borderStrong,
    },
  });
