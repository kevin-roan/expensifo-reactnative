import { create } from "zustand";

/**
 * The wallet editor's return channel from the currency picker.
 *
 * Router navigation carries no result, so the picker publishes its choice here
 * and the editor consumes it once. `null` means "no currency" (the wallet
 * stores NULL); `undefined` means nothing was picked — the user came back.
 */
type CurrencyPickerState = {
  picked: string | null | undefined;
  publish: (code: string | null) => void;
  consume: () => void;
};

export const useCurrencyPickerBus = create<CurrencyPickerState>((set) => ({
  picked: undefined,
  publish: (code) => set({ picked: code }),
  consume: () => set({ picked: undefined }),
}));
