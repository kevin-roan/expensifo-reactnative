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
  /** True once ANY screen has spoken — including Settings giving the button
   *  up. Until then `focused` being null means "nobody has claimed it yet",
   *  which is a different thing from "it was deliberately released". */
  claimed: boolean;
  /** The tab that registered most recently. With native tabs mounting lazily
   *  this is the best guess at which tab is on screen when focus events have
   *  not arrived, and it is what the button falls back to. */
  lastRegistered: TabFabKey | null;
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
  claimed: false,
  lastRegistered: null,
  spin: 0,
  register: (tab, action) =>
    set((state) => ({
      actions: { ...state.actions, [tab]: action },
      lastRegistered: tab,
    })),
  unregister: (tab) =>
    set((state) => {
      const { [tab]: _removed, ...rest } = state.actions;
      return {
        actions: rest,
        lastRegistered: state.lastRegistered === tab ? null : state.lastRegistered,
      };
    }),
  focus: (tab) => set({ focused: tab, claimed: true }),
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

/**
 * The action the button should perform right now.
 *
 * The focused tab's, once a screen has claimed the button. Before that it is
 * whichever tab registered last — because the button is the ONLY way to add a
 * record, and a focus callback that never fires (native tabs are still an
 * unstable API, and their screens mount lazily) would otherwise leave it
 * invisible and inert for the whole session with no way for the user to tell
 * why. Settings releasing the button is a claim like any other, so it still
 * takes the button away.
 */
export const useTabFabAction = () =>
  useTabFabStore((state) => {
    if (state.focused !== null) return state.actions[state.focused];
    if (state.claimed) return undefined;
    return state.lastRegistered === null ? undefined : state.actions[state.lastRegistered];
  });

/**
 * Runs the current action, read at press time rather than at render time, so a
 * button holding a closure from a render the store has since moved past still
 * does the right thing.
 */
export function pressTabFab(): void {
  const state = useTabFabStore.getState();
  const key = state.focused ?? (state.claimed ? null : state.lastRegistered);
  const action = key === null ? undefined : state.actions[key];
  if (action?.visible) action.onPress();
}

/** How many half-turns the button owes. See `spin` on the store. */
export const useTabFabSpin = () => useTabFabStore((state) => state.spin);
