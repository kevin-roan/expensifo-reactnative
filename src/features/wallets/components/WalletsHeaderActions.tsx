import { View } from "react-native";
import { ArrowsDownUp, DotsThreeVertical } from "phosphor-react-native";

import { Button, IconButton } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { createStyles } from "./WalletsHeaderActions.styles";

type WalletsHeaderActionsProps = {
  reorderMode: boolean;
  showArchived: boolean;
  onSort: () => void;
  onOverflow: () => void;
  onConfirmOrder: () => void;
};

/** The wallets app-bar actions; reordering replaces them all with OK. */
export function WalletsHeaderActions({
  reorderMode,
  showArchived,
  onSort,
  onOverflow,
  onConfirmOrder,
}: WalletsHeaderActionsProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  if (reorderMode) {
    return <Button label="OK" size="sm" onPress={onConfirmOrder} />;
  }

  return (
    <View style={styles.row}>
      {showArchived ? null : (
        <IconButton variant="surface" onPress={onSort}>
          <ArrowsDownUp size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
        </IconButton>
      )}
      <IconButton variant="surface" onPress={onOverflow}>
        <DotsThreeVertical
          size={theme.iconSize.md}
          color={theme.colors.icon}
          weight="bold"
        />
      </IconButton>
    </View>
  );
}
