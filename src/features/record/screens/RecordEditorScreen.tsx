import { useState } from "react";
import { ScrollView, View } from "react-native";
import { router } from "expo-router";
import { Trash } from "phosphor-react-native";

import {
  Button,
  IconButton,
  Screen,
  ScreenHeader,
  SegmentedControl,
} from "@/components/ui";
import { recordDraft, recordEditorCopy, recordTypeSegments } from "@/placeholders/record";
import { useTheme, useThemedStyles } from "@/theme";

import { AmountDisplay } from "../components/AmountDisplay";
import { DateSheet } from "../components/DateSheet";
import { InAppKeypad } from "../components/InAppKeypad";
import { RecordDetailList } from "../components/RecordDetailList";
import { RecurrenceSheet } from "../components/RecurrenceSheet";
import { TagPickerSheet } from "../components/TagPickerSheet";
import { WalletPickerSheet } from "../components/WalletPickerSheet";
import { createStyles } from "./RecordEditorScreen.styles";

type RecordEditorScreenProps = {
  mode: "create" | "edit";
  /** Present in edit mode — nothing is fetched with it in the UI phase. */
  recordId?: string;
};

/** Add / edit record page: amount, fields and the in-app keypad. */
export function RecordEditorScreen({ mode }: RecordEditorScreenProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const [walletSheetVisible, setWalletSheetVisible] = useState(false);
  const [dateSheetVisible, setDateSheetVisible] = useState(false);
  const [tagSheetVisible, setTagSheetVisible] = useState(false);
  const [periodSheetVisible, setPeriodSheetVisible] = useState(false);

  return (
    <Screen edges={["top", "bottom"]} padded={false}>
      <View style={styles.gutter}>
        <ScreenHeader
          centered
          title={mode === "edit" ? recordEditorCopy.editTitle : recordEditorCopy.createTitle}
          onBack={() => router.back()}
          right={
            mode === "edit" ? (
              <IconButton variant="surface">
                <Trash size={theme.iconSize.md} color={theme.colors.icon} weight="bold" />
              </IconButton>
            ) : undefined
          }
        />
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        <SegmentedControl segments={recordTypeSegments} value="expense" />
        <AmountDisplay
          currencySymbol={recordDraft.currencySymbol}
          amountLabel={recordDraft.amountLabel}
          walletCaption={recordDraft.walletCaption}
        />
        <RecordDetailList
          onOpenCategoryPicker={() => router.push("/record/select-category")}
          onOpenWalletSheet={() => setWalletSheetVisible(true)}
          onOpenDateSheet={() => setDateSheetVisible(true)}
          onOpenTagSheet={() => setTagSheetVisible(true)}
          onOpenPeriodSheet={() => setPeriodSheetVisible(true)}
        />
      </ScrollView>
      <View style={styles.footer}>
        <InAppKeypad />
        <Button
          label={recordEditorCopy.saveLabel}
          variant="primary"
          size="lg"
          fullWidth
          onPress={() => router.back()}
        />
      </View>

      <WalletPickerSheet
        visible={walletSheetVisible}
        onClose={() => setWalletSheetVisible(false)}
      />
      <DateSheet visible={dateSheetVisible} onClose={() => setDateSheetVisible(false)} />
      <TagPickerSheet visible={tagSheetVisible} onClose={() => setTagSheetVisible(false)} />
      <RecurrenceSheet
        visible={periodSheetVisible}
        onClose={() => setPeriodSheetVisible(false)}
      />
    </Screen>
  );
}
