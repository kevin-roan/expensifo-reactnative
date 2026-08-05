import { ActivityIndicator, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { Trash } from "phosphor-react-native";

import { Button, IconButton, Screen, ScreenHeader } from "@/components/ui";
import { usePreference } from "@/store/preferences";
import { useTheme, useThemedStyles } from "@/theme";

import { AmountDisplay } from "../components/AmountDisplay";
import { AmountField } from "../components/AmountField";
import { EditorSheetHost } from "../components/EditorSheetHost";
import { InAppKeypad } from "../components/InAppKeypad";
import { RecordDetailList } from "../components/RecordDetailList";
import { editorCopy } from "../copy";
import { useEditorSheets } from "../hooks/useEditorSheets";
import { useEditorView } from "../hooks/useEditorView";
import { useRecordEditor } from "../hooks/useRecordEditor";
import type { RecordEditorMode } from "../types";
import { createStyles } from "./RecordEditorScreen.styles";

type RecordEditorScreenProps = {
  mode: RecordEditorMode;
  recordId?: string;
  patternId?: string;
  /** Pre-selected category, passed by the picker when a record is created. */
  categoryName?: string;
  categoryKind?: "expense" | "income";
};

const IN_APP_KEYBOARD = 2;

/** Add / edit a record — or, in pattern mode, the recurring template itself. */
export function RecordEditorScreen({
  mode,
  recordId,
  patternId,
  categoryName,
  categoryKind,
}: RecordEditorScreenProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const keyboardType = usePreference("amountInputKeyboardType");
  const sheets = useEditorSheets();

  const parsedId = recordId === undefined ? Number.NaN : Number(recordId);
  const editor = useRecordEditor({
    mode,
    recordId: Number.isFinite(parsedId) ? parsedId : null,
    patternId: patternId ?? null,
    categoryName,
    categoryKind,
  });
  const view = useEditorView(editor);
  const useKeypad = keyboardType === IN_APP_KEYBOARD;

  if (editor.loading) {
    return (
      <Screen edges={["top", "bottom"]}>
        <ScreenHeader centered title={view.title} onBack={() => router.back()} />
        <View style={styles.loading}>
          <ActivityIndicator color={theme.colors.icon} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={["top", "bottom"]} padded={false}>
      <View style={styles.gutter}>
        <ScreenHeader
          centered
          title={view.title}
          onBack={() => router.back()}
          right={
            editor.canDelete ? (
              <IconButton variant="surface" onPress={editor.remove}>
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
        {useKeypad ? (
          <AmountDisplay
            sign={view.sign}
            currencySymbol={view.currencySymbol}
            text={editor.amount.text}
            placeholder={editorCopy.amountPlaceholder}
            caption={view.amountCaption}
          />
        ) : (
          <AmountField
            amount={editor.amount}
            sign={view.sign}
            currencySymbol={view.currencySymbol}
            caption={view.amountCaption}
            keyboard={keyboardType === 0 ? 0 : 1}
          />
        )}
        <RecordDetailList
          editor={editor}
          view={view}
          sheets={sheets}
          onOpenCategoryPicker={() =>
            router.push({
              pathname: "/record/select-category",
              params: {
                returnTo: "editor",
                // So the picker can mark the category the record already carries.
                selected: editor.draft.category?.name ?? "",
              },
            })
          }
        />
      </ScrollView>
      <View style={styles.footer}>
        {useKeypad ? (
          <InAppKeypad amount={editor.amount} onSubmit={editor.amount.submit} />
        ) : null}
        <Button
          label={editorCopy.save}
          variant="primary"
          size="lg"
          fullWidth
          disabled={!editor.canSave}
          onPress={editor.save}
        />
      </View>

      <EditorSheetHost editor={editor} sheets={sheets} />
    </Screen>
  );
}
