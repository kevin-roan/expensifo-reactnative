import { Fragment, useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";

import { AppText, Button, Divider, Screen, ScreenHeader, SettingGroup } from "@/components/ui";
import { csvMappingCopy } from "@/placeholders/csv";
import { csvColumns, csvTargetFieldOptions } from "@/placeholders/settings";
import { useThemedStyles } from "@/theme";

import { FieldPickerSheet } from "../components/FieldPickerSheet";
import { MappingRow } from "../components/MappingRow";
import { StepIndicator } from "../components/StepIndicator";
import { WizardFooter } from "../components/WizardFooter";
import { createStyles } from "./CsvMappingScreen.styles";

/** Step two — map each source column to a record field. */
export function CsvMappingScreen() {
  const styles = useThemedStyles(createStyles);
  const [fieldSheetVisible, setFieldSheetVisible] = useState(false);

  return (
    <Screen
      scroll
      contentContainerStyle={styles.content}
      footer={
        <WizardFooter>
          <Button
            label={csvMappingCopy.backLabel}
            variant="secondary"
            onPress={() => router.back()}
            style={styles.action}
          />
          <Button
            label={csvMappingCopy.previewLabel}
            onPress={() => router.push("/settings/csv-import/preview")}
            style={styles.action}
          />
        </WizardFooter>
      }
    >
      <View>
        <ScreenHeader title={csvMappingCopy.title} onBack={() => router.back()} />
        <StepIndicator step={2} />
        <AppText variant="caption" color="textSecondary" style={styles.caption}>
          {csvMappingCopy.caption}
        </AppText>
      </View>

      <SettingGroup>
        {csvColumns.map((column, index) => (
          <Fragment key={column.id}>
            {index > 0 ? <Divider /> : null}
            <MappingRow
              column={column}
              targetLabel={column.targetField}
              onPress={() => setFieldSheetVisible(true)}
            />
          </Fragment>
        ))}
      </SettingGroup>

      <FieldPickerSheet
        visible={fieldSheetVisible}
        selectedKey={csvTargetFieldOptions[0].key}
        onClose={() => setFieldSheetVisible(false)}
      />
    </Screen>
  );
}
