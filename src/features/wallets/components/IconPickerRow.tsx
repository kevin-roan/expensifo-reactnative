import { View } from "react-native";

import { AppText, IconTile } from "@/components/ui";
import { walletIconOptions } from "@/placeholders";
import { editWalletCopy } from "@/placeholders/walletsExtra";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./IconPickerRow.styles";

type IconPickerRowProps = {
  selectedIcon: string;
};

/** Wrapped grid of the available wallet glyphs. */
export function IconPickerRow({ selectedIcon }: IconPickerRowProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.section}>
      <AppText variant="label" color="textSecondary">
        {editWalletCopy.iconSectionTitle}
      </AppText>
      <View style={styles.grid}>
        {walletIconOptions.map((name) => (
          <IconTile
            key={name}
            name={name}
            size="md"
            variant={name === selectedIcon ? "inverse" : "outline"}
          />
        ))}
      </View>
    </View>
  );
}
