import { View } from "react-native";
import { CheckCircle, Info } from "phosphor-react-native";

import { AppText, Card } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { createStyles } from "./InfoCard.styles";

type InfoCardProps = {
  text: string;
  /** `done` marks a satisfied state, `info` an instruction still outstanding. */
  tone?: "info" | "done";
};

/** Explanatory card standing in for a list that has nothing to show. */
export function InfoCard({ text, tone = "info" }: InfoCardProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const Glyph = tone === "done" ? CheckCircle : Info;

  return (
    <Card variant="outline">
      <View style={styles.row}>
        <Glyph size={theme.iconSize.md} color={theme.colors.iconMuted} weight="bold" />
        <AppText variant="body" color="textSecondary" style={styles.text}>
          {text}
        </AppText>
      </View>
    </Card>
  );
}
