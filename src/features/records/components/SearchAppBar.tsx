import { View } from "react-native";

import { Button, SearchBar } from "@/components/ui";
import { recordsSearchPlaceholder } from "@/placeholders/records";
import { useThemedStyles } from "@/theme";
import { createStyles } from "./SearchAppBar.styles";

type SearchAppBarProps = {
  onCancel: () => void;
};

/** Search mode of the records app bar — the field replaces the title. */
export function SearchAppBar({ onCancel }: SearchAppBarProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.row}>
      <SearchBar
        value=""
        placeholder={recordsSearchPlaceholder}
        style={styles.field}
      />
      <Button label="Cancel" variant="ghost" size="sm" onPress={onCancel} />
    </View>
  );
}
