import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Trash } from "phosphor-react-native";

import {
  AppText,
  Button,
  Divider,
  IconButton,
  IconTile,
  Screen,
  ScreenHeader,
  SettingGroup,
  SettingNavRow,
  SettingToggleRow,
  TextField,
} from "@/components/ui";
import { walletKindOptions, wallets } from "@/placeholders";
import { editWalletCopy, walletKindLabelByKey } from "@/placeholders/walletsExtra";
import { useTheme, useThemedStyles } from "@/theme";

import { IconPickerRow } from "../components/IconPickerRow";
import { OptionSheet } from "../components/OptionSheet";
import { createStyles } from "./EditWalletScreen.styles";

type EditWalletScreenProps = {
  /** Present when editing an existing wallet. */
  id?: string;
};

/** Create / edit wallet form. Values are hardcoded placeholders. */
export function EditWalletScreen({ id }: EditWalletScreenProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const [kindSheetVisible, setKindSheetVisible] = useState(false);

  const isEditing = Boolean(id);
  const wallet = wallets[0];

  const footer = (
    <View style={styles.footer}>
      <Button
        label={editWalletCopy.saveLabel}
        variant="primary"
        size="lg"
        fullWidth
        onPress={() => router.back()}
      />
      {isEditing ? (
        <Button
          label={editWalletCopy.deleteLabel}
          variant="destructive"
          size="md"
          fullWidth
          onPress={() => router.back()}
        />
      ) : null}
    </View>
  );

  return (
    <Screen padded={false} scroll contentContainerStyle={styles.content} footer={footer}>
      <ScreenHeader
        centered
        title={isEditing ? editWalletCopy.editTitle : editWalletCopy.newTitle}
        onBack={() => router.back()}
        right={
          isEditing ? (
            <IconButton variant="surface">
              <Trash size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
            </IconButton>
          ) : undefined
        }
      />
      <View style={styles.preview}>
        <IconTile name={wallet.icon} size="lg" variant="inverse" />
        <AppText variant="title">
          {isEditing ? wallet.name : editWalletCopy.previewFallbackName}
        </AppText>
      </View>
      <View style={styles.fields}>
        <TextField
          label={editWalletCopy.nameLabel}
          placeholder={editWalletCopy.namePlaceholder}
          value={isEditing ? wallet.name : ""}
        />
        <TextField
          label={editWalletCopy.balanceLabel}
          placeholder={editWalletCopy.balancePlaceholder}
          keyboardType="decimal-pad"
          value={isEditing ? wallet.balanceLabel : ""}
        />
      </View>
      <SettingGroup>
        <SettingNavRow
          title={editWalletCopy.kindRowTitle}
          value={walletKindLabelByKey[wallet.kind]}
          onPress={() => setKindSheetVisible(true)}
        />
        <Divider />
        <SettingNavRow
          title={editWalletCopy.currencyRowTitle}
          value={wallet.currencyCode}
          onPress={() => router.push("/wallets/currency")}
        />
        <Divider />
        <SettingToggleRow
          title={editWalletCopy.excludeTitle}
          subtitle={editWalletCopy.excludeSubtitle}
          value={false}
        />
      </SettingGroup>
      <IconPickerRow selectedIcon={wallet.icon} />
      <OptionSheet
        visible={kindSheetVisible}
        title={editWalletCopy.kindSheetTitle}
        options={walletKindOptions}
        selectedKey={wallet.kind}
        onClose={() => setKindSheetVisible(false)}
      />
    </Screen>
  );
}
