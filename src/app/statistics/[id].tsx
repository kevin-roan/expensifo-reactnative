import { useLocalSearchParams } from "expo-router";

import { CategoryStatisticsScreen } from "@/features/statistics";

export default function CategoryStatisticsRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <CategoryStatisticsScreen categoryId={id ?? ""} />;
}
