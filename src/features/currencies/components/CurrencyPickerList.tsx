import { FlatList, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { Divider, EmptyState, SearchBar } from "@/components/ui";
import { staggerDelay, useTheme, useThemedStyles } from "@/theme";
import { CurrencyRow } from "./CurrencyRow";
import { createStyles } from "./CurrencyPickerList.styles";

/** One selectable catalogue entry. */
export type PickerCurrency = {
  code: string;
  name: string;
  symbol: string;
  /** Extra line under the name, e.g. "Already added". */
  note?: string;
};

type CurrencyPickerListProps = {
  items: readonly PickerCurrency[];
  query: string;
  onQueryChange: (next: string) => void;
  selectedCode?: string | null;
  onSelect: (code: string) => void;
  searchPlaceholder?: string;
  /** Shown with the empty state when a search matched nothing. */
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
};

/** Searchable currency list: the shared body of every picker screen. */
export function CurrencyPickerList({
  items,
  query,
  onQueryChange,
  selectedCode,
  onSelect,
  searchPlaceholder = "Search currency",
  emptyActionLabel,
  onEmptyAction,
}: CurrencyPickerListProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <SearchBar
        value={query}
        onChangeText={onQueryChange}
        onClear={() => onQueryChange("")}
        placeholder={searchPlaceholder}
      />

      <FlatList
        data={items}
        keyExtractor={(item) => item.code}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <Divider inset />}
        renderItem={({ item, index }) => (
          <Animated.View
            entering={FadeIn.duration(theme.durations.fast).delay(staggerDelay(index))}
          >
            <CurrencyRow
              code={item.code}
              detail={item.note ? `${item.name} · ${item.note}` : item.name}
              symbol={item.symbol}
              // Undefined in a picker with nothing ticked, so those rows do not
              // carry an empty check gutter.
              selected={selectedCode === undefined ? undefined : item.code === selectedCode}
              onPress={() => onSelect(item.code)}
            />
          </Animated.View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="cash"
            title="No currency found"
            description="Would you like to add your own currency?"
            actionLabel={emptyActionLabel}
            onActionPress={onEmptyAction}
          />
        }
      />
    </View>
  );
}
