import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";

import {
  Button,
  Divider,
  Screen,
  ScreenHeader,
  SettingGroup,
  SettingNavRow,
  SettingToggleRow,
} from "@/components/ui";
import { csvDelimiterOptions, csvImportCopy, csvSelectedFile } from "@/placeholders/csv";
import { wallets } from "@/placeholders/wallets";
import { useThemedStyles } from "@/theme";

import { OptionSheet } from "../components/OptionSheet";
import { SelectedFileCard } from "../components/SelectedFileCard";
import { StepIndicator } from "../components/StepIndicator";
import { WalletSheet } from "../components/WalletSheet";
import { WizardFooter } from "../components/WizardFooter";
import { createStyles } from "./CsvImportScreen.styles";

/** Step one — pick the file and set the import options. */
export function CsvImportScreen() {
  const styles = useThemedStyles(createStyles);
  const [walletSheetVisible, setWalletSheetVisible] = useState(false);
  const [delimiterSheetVisible, setDelimiterSheetVisible] = useState(false);

  return (
    <Screen
      scroll
      contentContainerStyle={styles.content}
      footer={
        <WizardFooter>
          <Button
            label={csvImportCopy.continueLabel}
            onPress={() => router.push("/settings/csv-import/mapping")}
            style={styles.action}
          />
        </WizardFooter>
      }
    >
      <View>
        <ScreenHeader title={csvImportCopy.title} onBack={() => router.back()} />
        <StepIndicator step={1} />
      </View>

      <SelectedFileCard
        fileName={csvSelectedFile.name}
        sizeLabel={csvSelectedFile.sizeLabel}
      />

      <SettingGroup title={csvImportCopy.optionsGroupTitle}>
        <SettingNavRow
          title={csvImportCopy.walletRowTitle}
          value={wallets[0].name}
          onPress={() => setWalletSheetVisible(true)}
        />
        <Divider />
        <SettingNavRow
          title={csvImportCopy.delimiterRowTitle}
          value={csvDelimiterOptions[0].label}
          onPress={() => setDelimiterSheetVisible(true)}
        />
        <Divider />
        <SettingToggleRow
          title={csvImportCopy.headerRowTitle}
          subtitle={csvImportCopy.headerRowSubtitle}
          value
        />
        <Divider />
        <SettingToggleRow
          title={csvImportCopy.skipDuplicatesTitle}
          subtitle={csvImportCopy.skipDuplicatesSubtitle}
          value
        />
      </SettingGroup>

      <WalletSheet
        visible={walletSheetVisible}
        selectedId={wallets[0].id}
        onClose={() => setWalletSheetVisible(false)}
      />
      <OptionSheet
        visible={delimiterSheetVisible}
        title={csvImportCopy.delimiterSheetTitle}
        options={csvDelimiterOptions}
        selectedKey={csvDelimiterOptions[0].key}
        onClose={() => setDelimiterSheetVisible(false)}
      />
    </Screen>
  );
}
