import { Fragment } from "react";
import { View } from "react-native";
import { router } from "expo-router";

import {
  Button,
  Divider,
  EmptyState,
  IconButton,
  Screen,
  ScreenHeader,
  SettingGroup,
} from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { FloppyDisk, FolderOpen } from "phosphor-react-native";

import { MappingFieldRow } from "../components/MappingFieldRow";
import { MappingSheets } from "../components/MappingSheets";
import { NoticeBanner } from "../components/NoticeBanner";
import { SamplePreview } from "../components/SamplePreview";
import { StepIndicator } from "../components/StepIndicator";
import { WizardFooter } from "../components/WizardFooter";
import { useCsvMappingStep } from "../hooks/useCsvMappingStep";
import { createStyles } from "./CsvMappingScreen.styles";

const INFO =
  "Point each record field at the column that holds it. Columns were matched " +
  "by name where the header made it obvious.";

const MISSING =
  "Amount, Date/Time and Category are required — nothing can be imported until " +
  "all three are mapped.";

/** Step three — the field-to-column mapping and its live sample. */
export function CsvMappingScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const state = useCsvMappingStep();

  if (!state.ready) {
    return (
      <Screen>
        <ScreenHeader title="Map columns" onBack={() => router.back()} />
        <EmptyState
          icon="note"
          title="Nothing to map"
          description="Go back and paste the contents of a CSV file."
          actionLabel="Back"
          onActionPress={() => router.back()}
        />
      </Screen>
    );
  }

  return (
    <Screen
      scroll
      contentContainerStyle={styles.content}
      footer={
        <WizardFooter>
          <Button
            label="Next sample"
            variant="secondary"
            disabled={!state.sample.canCycle}
            onPress={state.sample.nextSample}
            style={styles.action}
          />
          <Button
            label="Continue"
            disabled={!state.canContinue}
            onPress={state.goToSummary}
            style={styles.action}
          />
        </WizardFooter>
      }
    >
      <View>
        <ScreenHeader
          title="Map columns"
          onBack={() => router.back()}
          right={
            <>
              <IconButton variant="surface" onPress={() => state.openSheet("save")}>
                <FloppyDisk
                  size={theme.iconSize.md}
                  color={theme.colors.icon}
                  weight="regular"
                />
              </IconButton>
              <IconButton variant="surface" onPress={() => state.openSheet("load")}>
                <FolderOpen
                  size={theme.iconSize.md}
                  color={theme.colors.icon}
                  weight="regular"
                />
              </IconButton>
            </>
          }
        />
        <StepIndicator step={3} />
      </View>

      <View style={styles.block}>
        <NoticeBanner messages={INFO} />
        <SettingGroup>
          {state.entries.map((entry, index) => (
            <Fragment key={entry.field}>
              {index > 0 ? <Divider /> : null}
              <MappingFieldRow
                entry={entry}
                onPress={() => state.editColumn(entry.field)}
              />
            </Fragment>
          ))}
        </SettingGroup>
        {state.canContinue ? null : <NoticeBanner tone="alert" messages={MISSING} />}
      </View>

      <SamplePreview
        sourcePairs={state.sample.sourcePairs}
        recordPairs={state.sample.recordPairs}
        hasSample={state.sample.hasSample}
      />

      <MappingSheets state={state} />
    </Screen>
  );
}
