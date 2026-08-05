import { useLocalSearchParams } from "expo-router";

import { CurrencyPickerScreen } from "@/features/wallets";

export default function Route() {
  const { selected } = useLocalSearchParams<{ selected?: string }>();

  return <CurrencyPickerScreen selected={selected} />;
}
