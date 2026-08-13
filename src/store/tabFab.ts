import { useCallback, useEffect } from "react";
import { useFocusEffect } from "expo-router";
import { create } from "zustand";

/** The two tabs that carry a floating add button. Settings has none. */
export type TabFabKey = "records" | "categories";

export type TabFabAction = {
  /** False while the tab is in a mode that has no add action (archived, reorder, select). */
  visible: boolean;
  onPress: () => void;
};

type TabFabState = {
  actions: Partial<Record<TabFabKey, TabFabAction>>;
  /** The tab last brought into view. Never cleared on blur — a pushed screen
   *  covers the tabs rather than replacing them, and going back must find the
   *  button exactly as it was left. */
  focused: TabFabKey | null;
  /** Half-turns the button owes. A screen bumps it when its add action changes
   *  meaning in place — the categories tab flipping between Expenses and
   *  Income — and the button answers with a 180° spin per bump. Monotonic, so
   *  a remounting button lands on the settled angle instead of replaying. */
  spin: number;
  register: (tab: TabFabKey, action: TabFabAction) => void;
  unregister: (tab: TabFabKey) => void;
  focus: (tab: TabFabKey | null) => void;
  bumpSpin: () => void;
};

/**
 * What the tab bar's single floating add button should do, per tab.
 *
 * The button itself lives beside the tab navigator, not inside a screen, so it
 * survives a tab switch instead of being torn down and faded back in with the
 * screen under it. Its action still belongs to the screen — only the screen
 * knows the category kind being listed, or that select mode is on — so each
 * tab publishes one here and the navigator renders whichever is focused.
 */
export const useTabFabStore = create<TabFabState>((set) => ({
  actions: {},
  focused: null,
  spin: 0,
  register: (tab, action) =>
    set((state) => ({ actions: { ...state.actions, [tab]: action } })),
  unregister: (tab) =>
    set((state) => {
      const { [tab]: _removed, ...rest } = state.actions;
      return { actions: rest };
    }),
  focus: (tab) => set({ focused: tab }),
  bumpSpin: () => set((state) => ({ spin: state.spin + 1 })),
}));

/**
 * Publish this tab's add action, and claim the button while the tab is in view.
 *
 * `onPress` is stored, so it must be stable — wrap it in `useCallback` — or the
 * registration re-runs on every render of the screen.
 */
export function useTabFab(tab: TabFabKey, visible: boolean, onPress: () => void) {
  const register = useTabFabStore((state) => state.register);
  const unregister = useTabFabStore((state) => state.unregister);
  const focus = useTabFabStore((state) => state.focus);

  useEffect(() => {
    register(tab, { visible, onPress });
    return () => unregister(tab);
  }, [register, unregister, tab, visible, onPress]);

  useFocusEffect(
    useCallback(() => {
      focus(tab);
    }, [focus, tab]),
  );
}

/**
 * Give up the button while this screen is in view — the Settings tab, which has
 * no add action of its own and must not inherit the tab it was opened from.
 */
export function useNoTabFab() {
  const focus = useTabFabStore((state) => state.focus);

  useFocusEffect(
    useCallback(() => {
      focus(null);
    }, [focus]),
  );
}

/** The focused tab's action, or undefined while no screen claims the button. */
export const useTabFabAction = () =>
  useTabFabStore((state) => (state.focused ? state.actions[state.focused] : undefined));

/** How many half-turns the button owes. See `spin` on the store. */
export const useTabFabSpin = () => useTabFabStore((state) => state.spin);
