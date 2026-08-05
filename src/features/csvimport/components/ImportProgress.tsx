import { View } from "react-native";

import { AppText, ProgressBar } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./ImportProgress.styles";

type ImportProgressProps = {
  /** 0 – 1, reported by the importer itself. */
  progress: number;
};

/** Determinate progress while the rows are written. */
export function ImportProgress({ progress }: ImportProgressProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.wrapper}>
      <ProgressBar progress={progress} />
      <AppText variant="body" color="textSecondary" align="center">
        Importing records…
      </AppText>
      <AppText variant="overline" color="textTertiary" align="center">
        {`${Math.round(progress * 100)}%`}
      </AppText>
    </View>
  );
}
