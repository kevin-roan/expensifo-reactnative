import { View } from "react-native";

import { AppText, IconTile } from "@/components/ui";
import type { IconName } from "@/components/ui/icons";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./WalletIcon.styles";

type WalletIconProps = {
  icon: IconName;
  iconEmoji?: string | null;
  size?: "sm" | "md" | "lg";
  selected?: boolean;
};

/** A wallet's glyph: its emoji when it has one, otherwise the icon tile. */
export function WalletIcon({
  icon,
  iconEmoji,
  size = "sm",
  selected = false,
}: WalletIconProps) {
  const styles = useThemedStyles(createStyles);

  if (iconEmoji) {
    return (
      <View style={[styles.tile, styles[size]]}>
        <AppText variant="title">{iconEmoji}</AppText>
      </View>
    );
  }

  return <IconTile name={icon} size={size} variant={selected ? "inverse" : "surface"} />;
}
