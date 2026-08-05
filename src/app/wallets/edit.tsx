import { useLocalSearchParams } from "expo-router";

import { EditWalletScreen } from "@/features/wallets";

export default function Route() {
  const { id } = useLocalSearchParams<{ id?: string }>();

  return <EditWalletScreen id={id} />;
}
