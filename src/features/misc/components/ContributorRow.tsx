import { View } from "react-native";
import { ArrowSquareOut } from "phosphor-react-native";

import { AppText, IconButton, ListRow } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import type { Contributor } from "@/models";
import { createStyles } from "./ContributorRow.styles";

type ContributorRowProps = {
  contributor: Contributor;
  onOpen?: () => void;
};

/** Contributor list row: initials tile, name, role and an external-link button. */
export function ContributorRow({ contributor, onOpen }: ContributorRowProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);


  return (
    <ListRow
      title={contributor.name}
      subtitle={contributor.roleLabel}
      left={
        <View style={styles.avatar}>
          <AppText variant="labelStrong" color="textSecondary">
            {contributor.initials}
          </AppText>
        </View>
      }
      right={
        <IconButton variant="plain" size="sm" round onPress={onOpen}>
          <ArrowSquareOut
            size={theme.iconSize.sm}
            color={theme.colors.iconMuted}
            weight="bold"
          />
        </IconButton>
      }
    />
  );
}
