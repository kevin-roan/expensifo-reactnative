import { useLocalSearchParams } from "expo-router";

import { EditProfileScreen } from "@/features/profiles";

export default function EditProfileRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();

  return <EditProfileScreen profileId={id} />;
}
