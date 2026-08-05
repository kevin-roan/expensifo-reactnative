import { useLocalSearchParams } from "expo-router";

import { WalletPickerScreen } from "@/features/wallets";

export default function Route() {
  const { purpose, from } = useLocalSearchParams<{ purpose?: string; from?: string }>();

  return <WalletPickerScreen purpose={purpose} from={from} />;
}
