import { Fragment, useCallback, useEffect, useState } from "react";
import { View } from "react-native";

import { Divider } from "@/components/ui";
import { useSeedOnChange } from "@/hooks/useSeededState";
import { useTheme } from "@/theme";

import type { WalletListItem } from "../types";
import { DraggableWalletRow } from "./DraggableWalletRow";
import { walletRowHeight } from "./WalletRow.styles";

type ReorderableWalletListProps = {
  wallets: readonly WalletListItem[];
  /** Announces the pending order; nothing is persisted until the screen says so. */
  onOrderChange: (ids: number[]) => void;
};

/**
 * The list in drag-reorder mode. The pending order lives here and is only
 * reported upwards — a reload or a cancel simply discards it.
 */
export function ReorderableWalletList({
  wallets,
  onOrderChange,
}: ReorderableWalletListProps) {
  const theme = useTheme();
  const rowHeight = walletRowHeight(theme);
  const [order, setOrder] = useState<WalletListItem[]>([...wallets]);

  // A reload replaces the pending order with whatever the query returned.
  useSeedOnChange(wallets, (next) => setOrder([...next]));

  useEffect(() => {
    onOrderChange(order.map((wallet) => wallet.id));
  }, [onOrderChange, order]);

  const move = useCallback((from: number, to: number) => {
    setOrder((current) => {
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }, []);

  return (
    <View>
      {order.map((wallet, index) => (
        // A fragment, not a wrapper: the dragged row lifts above its siblings
        // only while its own zIndex competes with theirs.
        <Fragment key={wallet.id}>
          {index > 0 ? <Divider /> : null}
          <DraggableWalletRow
            wallet={wallet}
            index={index}
            count={order.length}
            rowHeight={rowHeight}
            onMove={move}
          />
        </Fragment>
      ))}
    </View>
  );
}
