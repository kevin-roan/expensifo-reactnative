import { ArrowsDownUp, DotsThreeVertical } from "phosphor-react-native";

import { Button, IconButton } from "@/components/ui";
import { useTheme } from "@/theme";

type WalletsHeaderActionsProps = {
  reorderMode: boolean;
  showArchived: boolean;
  onSort: () => void;
  onOverflow: () => void;
  onConfirmOrder: () => void;
};

/**
 * The wallets app-bar actions; reordering replaces them all with OK.
 *
 * These are returned bare, not in a row of their own: `ScreenHeader` already
 * lays its action slot out horizontally, so the gap between the buttons is the
 * one every other screen's header uses rather than a second, local one.
 */
export function WalletsHeaderActions({
  reorderMode,
  showArchived,
  onSort,
  onOverflow,
  onConfirmOrder,
}: WalletsHeaderActionsProps) {
  const theme = useTheme();

  if (reorderMode) {
    return <Button label="OK" size="sm" onPress={onConfirmOrder} />;
  }

  return (
    <>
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
    </>
  );
}
