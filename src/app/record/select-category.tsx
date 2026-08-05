import { useLocalSearchParams } from "expo-router";

import { SelectCategoryScreen } from "@/features/record";

export default function SelectCategoryRoute() {
  const { returnTo, selected } = useLocalSearchParams<{
    returnTo?: string;
    selected?: string;
  }>();

  return <SelectCategoryScreen returnTo={returnTo} selectedName={selected} />;
}
