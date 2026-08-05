import { Pressable, View } from "react-native";
import { CaretRight } from "phosphor-react-native";

import { AmountText, AppText, IconTile, ProgressBar } from "@/components/ui";
import type { AggregatedItem } from "@/placeholders/statisticsExtra";
import { useTheme, useThemedStyles } from "@/theme";
import { createStyles } from "./AggregatedRow.styles";

type AggregatedRowProps = {
  item: AggregatedItem;
  onSelect: (id: string) => void;
};

/** Icon tile, label, share bar, percent and amount — taps drill down. */
export function AggregatedRow({ item, onSelect }: AggregatedRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  const handlePress = () => {
    onSelect(item.id);
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <IconTile name={item.icon} size="sm" shape="squircle" />

      <View style={styles.body}>
        <View style={styles.labelRow}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {item.label}
          </AppText>
          <AmountText value={item.amountLabel} variant="amountSmall" />
        </View>

        <ProgressBar progress={item.share} height={4} />

        <View style={styles.metaRow}>
          <AppText variant="caption" color="textTertiary">
            {item.percentLabel}
          </AppText>
        </View>
      </View>

      <CaretRight size={theme.iconSize.sm} color={theme.colors.iconMuted} weight="bold" />
    </Pressable>
  );
}
