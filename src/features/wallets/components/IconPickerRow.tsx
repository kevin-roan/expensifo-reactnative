import { Pressable, View } from "react-native";

import { AppText, IconTile } from "@/components/ui";
import type { IconName } from "@/components/ui/icons";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./IconPickerRow.styles";

/** The glyphs a wallet may carry. Every key exists in the icon registry. */
export const WALLET_ICONS: readonly IconName[] = [
  "wallet",
  "bank",
  "card",
  "cash",
  "savings",
  "bag",
  "home",
  "travel",
  "car",
  "gift",
  "star",
  "phone",
];

type IconPickerRowProps = {
  selected: IconName;
  onSelect: (icon: IconName) => void;
};

/** Wrapped grid of wallet glyphs. */
export function IconPickerRow({ selected, onSelect }: IconPickerRowProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.section}>
      <AppText variant="label" color="textSecondary">
        Icon
      </AppText>
      <View style={styles.grid}>
        {WALLET_ICONS.map((name) => (
          <Pressable
            key={name}
            onPress={() => onSelect(name)}
            style={({ pressed }) => (pressed ? styles.pressed : undefined)}
          >
            <IconTile
              name={name}
              size="md"
              variant={name === selected ? "inverse" : "outline"}
            />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
