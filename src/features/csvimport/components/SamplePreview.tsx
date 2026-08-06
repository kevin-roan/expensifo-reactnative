import { View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { AppText } from "@/components/ui";
import { motion, useThemedStyles } from "@/theme";

import type { SamplePair } from "../hooks/useCsvSample";
import { NoticeBanner } from "./NoticeBanner";
import { createStyles } from "./SamplePreview.styles";

type PairTableProps = {
  title: string;
  pairs: readonly SamplePair[];
  strong?: boolean;
};

function PairTable({ title, pairs, strong = false }: PairTableProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.block}>
      <AppText variant="overline" color="textTertiary">
        {title}
      </AppText>
      <View style={[styles.table, strong && styles.tableStrong]}>
        {pairs.map((pair) => (
          <View key={pair.label} style={styles.row}>
            <AppText
              variant="caption"
              color="textSecondary"
              numberOfLines={1}
              style={styles.label}
            >
              {pair.label}
            </AppText>
            {/* Only the amount line is money, so only it is set in mono. */}
            <AppText
              variant={pair.money ? "amountSmall" : "label"}
              numberOfLines={2}
              style={styles.value}
            >
              {pair.value === "" ? "—" : pair.value}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

type SamplePreviewProps = {
  sourcePairs: readonly SamplePair[];
  recordPairs: readonly SamplePair[];
  hasSample: boolean;
};

/** One CSV row beside the record the current mapping would create from it. */
export function SamplePreview({
  sourcePairs,
  recordPairs,
  hasSample,
}: SamplePreviewProps) {
  const styles = useThemedStyles(createStyles);

  if (!hasSample) {
    return <NoticeBanner messages="There are no rows to preview." />;
  }

  return (
    <Animated.View
      entering={FadeIn.duration(motion.durations.base)}
      style={styles.section}
    >
      <AppText variant="title">Live preview</AppText>
      <PairTable title="Original CSV row" pairs={sourcePairs} />
      {recordPairs.length > 0 ? (
        <PairTable title="Imported record" pairs={recordPairs} strong />
      ) : (
        <NoticeBanner
          tone="alert"
          messages="This row cannot be read with the current mapping."
        />
      )}
    </Animated.View>
  );
}
