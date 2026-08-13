import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { useThemedStyles } from "@/theme";
import { AppText } from "./AppText";
import { createStyles } from "./FieldRow.styles";
import { IconTile } from "./IconTile";
import type { IconName } from "./icons";

type FieldRowProps = {
  /** Leading glyph, from the icon registry. Always a tile — never a bare icon. */
  icon: IconName | string;
  /** One or two `FieldValue` columns, plus whatever separates them. */
  children: ReactNode;
  /** Trailing slot — a clear button, a chevron, a value. */
  right?: ReactNode;
};

/**
 * A row of an editor form: leading tile, content columns, trailing control.
 *
 * Its geometry is `ListRow`'s exactly — same minimum height, same vertical
 * padding, same `md` gap, same `sm` tile — because the two sit inside the same
 * grouped card. One of them drawing a bare icon where the other draws a tile is
 * the single most visible way a form loses its rhythm, so the tile lives here
 * and no caller can opt out of it.
 */
export function FieldRow({ icon, children, right }: FieldRowProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.row}>
      <IconTile name={icon} size="sm" variant="surface" />
      {children}
      {right}
    </View>
  );
}

type FieldValueProps = {
  /** The field's name, above the value it holds. */
  label: string;
  value: string;
  /** True when `value` stands in for a choice not yet made: it renders muted. */
  empty?: boolean;
  onPress?: () => void;
  /** Long-press clears an optional field, as the reference app does. */
  onLongPress?: () => void;
};

/** A label over the value it holds — the content column of a `FieldRow`. */
export function FieldValue({
  label,
  value,
  empty = false,
  onPress,
  onLongPress,
}: FieldValueProps) {
  const styles = useThemedStyles(createStyles);

  const content = (
    <>
      <AppText variant="caption" color="textTertiary">
        {label}
      </AppText>
      <AppText variant="bodyMedium" color={empty ? "textTertiary" : "text"} numberOfLines={1}>
        {value}
      </AppText>
    </>
  );

  if (!onPress) {
    return <View style={styles.value}>{content}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [styles.value, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

/** The glyph between two value columns in one row — an arrow, a clock. */
export function FieldSeparator({ children }: { children: ReactNode }) {
  const styles = useThemedStyles(createStyles);
  return <View style={styles.separator}>{children}</View>;
}
