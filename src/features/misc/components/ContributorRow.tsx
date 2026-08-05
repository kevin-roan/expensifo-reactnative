import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { AppText, ListRow } from "@/components/ui";
import { motion, useThemedStyles } from "@/theme";
import { createStyles } from "./ContributorRow.styles";

/** A single entry in the contributors list. Placeholder data only. */
export type ContributorEntry = {
  id: string;
  name: string;
  initials: string;
  handle: string;
  role: string;
};

type ContributorRowProps = {
  contributor: ContributorEntry;
  /** Position in the list, used for the staggered entrance. */
  index?: number;
};

/**
 * Contributor row: initials avatar, name and "@handle · role" subtitle. No
 * open-in-new glyph — no external destination is shipped, and the affordance
 * would promise a tap that cannot happen.
 */
export function ContributorRow({ contributor, index = 0 }: ContributorRowProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <Animated.View
      entering={FadeInDown.duration(motion.durations.base)
        .easing(motion.easings.out)
        .delay(motion.staggerDelay(index))}
    >
      <ListRow
        title={contributor.name}
        subtitle={`@${contributor.handle} · ${contributor.role}`}
        left={
          <View style={styles.avatar}>
            <AppText variant="labelStrong" color="textSecondary">
              {contributor.initials}
            </AppText>
          </View>
        }
      />
    </Animated.View>
  );
}
