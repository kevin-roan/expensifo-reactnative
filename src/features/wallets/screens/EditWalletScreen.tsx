import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Archive, Trash } from "phosphor-react-native";

import {
  ActionSheet,
  AppText,
  Button,
  IconButton,
  Screen,
  ScreenHeader,
  SettingGroup,
  SettingNavRow,
  TextField,
} from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";

import { IconPickerRow } from "../components/IconPickerRow";
import { WalletIcon } from "../components/WalletIcon";
import { useWalletEditor } from "../hooks/useWalletEditor";
import { createStyles } from "./EditWalletScreen.styles";

type EditWalletScreenProps = {
  /** Present when editing an existing wallet. */
  id?: string;
};

/** Create / edit wallet. The Balance field writes back as a correction term. */
export function EditWalletScreen({ id }: EditWalletScreenProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const editor = useWalletEditor(id);
  const [deleteVisible, setDeleteVisible] = useState(false);

  const wallet = editor.wallet;
  const canDelete = wallet !== null && !wallet.isDefault;

  const footer = (
    <View style={styles.footer}>
      <Button label="Save" variant="primary" size="lg" fullWidth onPress={editor.save} />
    </View>
  );

  return (
    <Screen padded={false} scroll contentContainerStyle={styles.content} footer={footer}>
      <ScreenHeader
        centered
        title={editor.isEditing ? "Edit wallet" : "New wallet"}
        onBack={() => router.back()}
        right={
          wallet ? (
            // No wrapper: `ScreenHeader` already lays its action slot out as a
            // row, so the gap between these buttons is the app-wide one.
            <>
              <IconButton variant="surface" onPress={editor.toggleArchive}>
                <Archive
                  size={theme.iconSize.md}
                  color={theme.colors.icon}
                  weight={wallet.isArchived ? "fill" : "bold"}
                />
              </IconButton>
              {canDelete ? (
                <IconButton variant="surface" onPress={() => setDeleteVisible(true)}>
                  <Trash size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
                </IconButton>
              ) : null}
            </>
          ) : undefined
        }
      />

      <View style={styles.preview}>
        <WalletIcon icon={editor.icon} iconEmoji={wallet?.iconEmoji} size="lg" selected />
        <AppText variant="title">{editor.name || "New wallet"}</AppText>
      </View>

      <View style={styles.fields}>
        <TextField
          label="Name"
          placeholder="Wallet name"
          value={editor.name}
          onChangeText={editor.setName}
          helperText={editor.nameError ? "Please enter the wallet name" : undefined}
        />
        <TextField
          // A balance is money, so it is typed in the mono face.
          style={theme.typography.amount}
          label="Balance"
          placeholder="0"
          keyboardType="numbers-and-punctuation"
          value={editor.balanceText}
          onChangeText={editor.setBalanceText}
        />
      </View>

      <SettingGroup>
        <SettingNavRow
          title="Currency"
          value={editor.currencyLabel}
          onPress={() =>
            router.push({
              pathname: "/wallets/currency",
              params: { selected: editor.currency ?? "" },
            })
          }
        />
      </SettingGroup>

      <IconPickerRow selected={editor.icon} onSelect={editor.setIcon} />

      <ActionSheet
        visible={deleteVisible}
        title="Delete wallet"
        message="What should happen to the records in this wallet? Transfers involving it are always deleted."
        onClose={() => setDeleteVisible(false)}
        actions={[
          {
            key: "all",
            label: "Delete all records",
            onPress: () => void editor.deleteAllRecords(),
          },
          {
            key: "move",
            label: "Move records to another wallet",
            onPress: () =>
              router.push({
                pathname: "/wallets/select",
                params: { purpose: "move", from: String(wallet?.id ?? "") },
              }),
          },
          {
            key: "default",
            label: "Keep records in the default wallet",
            onPress: () => void editor.deleteKeepingRecords(),
          },
        ]}
      />
    </Screen>
  );
}
