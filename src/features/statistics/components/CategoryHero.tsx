import { View } from "react-native";

import {
  AmountText,
  AppText,
  Chip,
  GradientView,
  IconTile,
  ScreenHeader,
} from "@/components/ui";
import type { IconName } from "@/components/ui/icons";
import { useThemedStyles } from "@/theme";
import { createStyles } from "./CategoryHero.styles";

type CategoryHeroProps = {
  title: string;
  icon: IconName;
  totalLabel: string;
  captionLabels: string[];
  onBack: () => void;
};

/** Gradient hero for the category / tag drill-down. */
export function CategoryHero({
  title,
  icon,
  totalLabel,
  captionLabels,
  onBack,
}: CategoryHeroProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <GradientView preset="hero" direction="vertical" style={styles.hero}>
      <ScreenHeader onBack={onBack} />

      <View style={styles.body}>
        <IconTile name={icon} size="lg" variant="inverse" shape="squircle" />
        <AppText variant="h3" align="center">
          {title}
        </AppText>
        <AmountText value={totalLabel} variant="amountHero" direction="expense" />

        <View style={styles.chips}>
          {captionLabels.map((label) => (
            <Chip key={label} label={label} size="sm" />
          ))}
        </View>
      </View>
    </GradientView>
  );
}
