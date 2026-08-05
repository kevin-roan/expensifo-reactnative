import { ScrollView, View } from "react-native";

import { BottomSheet, Button } from "@/components/ui";
import { allCategories } from "@/placeholders/categories";
import { recordsFilterLabels } from "@/placeholders/records";
import { transactionFilters } from "@/placeholders/transactions";
import { wallets } from "@/placeholders/wallets";
import { useThemedStyles } from "@/theme";
import { FilterChipRow } from "./FilterChipRow";
import { createStyles } from "./FilterSheet.styles";

type FilterSheetProps = {
  visible: boolean;
  onClose: () => void;
};

/** Filter modal of the records page — chips are static. */
export function FilterSheet({ visible, onClose }: FilterSheetProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={recordsFilterLabels.title}
      footer={
        <View style={styles.footer}>
          <Button
            label={recordsFilterLabels.reset}
            variant="ghost"
            onPress={onClose}
            style={styles.footerButton}
          />
          <Button
            label={recordsFilterLabels.apply}
            variant="primary"
            onPress={onClose}
            style={styles.footerButton}
          />
        </View>
      }
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        style={styles.scroll}
      >
        <FilterChipRow
          title={recordsFilterLabels.type}
          options={transactionFilters.types}
          selectedKeys={["all"]}
          wrap
        />
        <FilterChipRow
          title={recordsFilterLabels.range}
          options={transactionFilters.ranges}
          selectedKeys={["month"]}
          wrap
        />
        <FilterChipRow
          title={recordsFilterLabels.sort}
          options={transactionFilters.sorts}
          selectedKeys={["date-desc"]}
          wrap
        />
        <FilterChipRow
          title={recordsFilterLabels.wallets}
          options={wallets.map((wallet) => ({ key: wallet.id, label: wallet.name }))}
          selectedKeys={[]}
        />
        <FilterChipRow
          title={recordsFilterLabels.categories}
          options={allCategories.map((category) => ({
            key: category.id,
            label: category.name,
          }))}
          selectedKeys={[]}
        />
      </ScrollView>
    </BottomSheet>
  );
}
