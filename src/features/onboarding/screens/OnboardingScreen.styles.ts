import { StyleSheet } from "react-native";

import type { Theme } from "@/theme";

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    /** The gutter comes from `Screen`; the body just fills what is left. */
    content: {
      flex: 1,
    },
    /**
     * Fixed `headerHeight` with equal flexible slots either side, so the
     * indicator stays optically centred whether or not the slots are filled.
     */
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: theme.layout.itemGap,
      height: theme.layout.headerHeight,
    },
    slot: {
      flex: 1,
      justifyContent: "center",
    },
    slotEnd: {
      alignItems: "flex-end",
    },
    /** A text action still owes the user 44pt of target. */
    skip: {
      minHeight: theme.layout.tile.md,
      justifyContent: "center",
      paddingLeft: theme.spacing.md,
    },
    pressed: {
      opacity: theme.opacity.pressed,
    },
    /**
     * Identical on every step — the same padding the wallet form's footer uses
     * — so the primary action is pinned in one place for the whole flow.
     */
    footer: {
      paddingHorizontal: theme.layout.screenPadding,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.xl,
      backgroundColor: theme.colors.background,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
  });
