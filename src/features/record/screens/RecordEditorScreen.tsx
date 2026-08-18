import { useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { router } from "expo-router";
import { Trash } from "phosphor-react-native";
import {
  KeyboardAwareScrollView,
  KeyboardStickyView,
} from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  Button,
  EmptyState,
  IconButton,
  Screen,
  ScreenFooter,
  ScreenHeader,
} from "@/components/ui";
import { usePreference } from "@/store/preferences";
import { useTheme, useThemedStyles } from "@/theme";

import { AmountHero } from "../components/AmountHero";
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
  /** True when viewing a projected FUTURE occurrence: show all, change nothing. */
  readOnly?: boolean;
  /** The viewed occurrence's UTC instant, in milliseconds. */
  occurrenceMillis?: number;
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
  readOnly,
  occurrenceMillis,
  categoryName,
  categoryKind,
}: RecordEditorScreenProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const keyboardType = usePreference("amountInputKeyboardType");
  const sheets = useEditorSheets();

  const parsedId = recordId === undefined ? Number.NaN : Number(recordId);
  const editor = useRecordEditor({
    mode,
    recordId: Number.isFinite(parsedId) ? parsedId : null,
    patternId: patternId ?? null,
    readOnly,
    occurrenceMillis: occurrenceMillis ?? null,
    categoryName,
    categoryKind,
  });
  const view = useEditorView(editor);
  // The in-app pad is dismissible like a system keyboard: its own key puts it
  // away, and the amount — the only thing it types into — brings it back.
  const [keypadShown, setKeypadShown] = useState(true);
  const useKeypad = keyboardType === IN_APP_KEYBOARD;
  const showKeypad = useKeypad && keypadShown && !editor.readOnly;

  // A read that failed is not a read still running. The editor used to sit on
  // this spinner forever when the database could not be opened, which is what
  // "the app does nothing" looks like from the outside.
  if (editor.loading || editor.error !== null) {
    return (
      <Screen>
        <ScreenHeader centered title={view.title} onBack={() => router.back()} />
        <View style={styles.loading}>
          {editor.error === null ? (
            <ActivityIndicator color={theme.colors.icon} />
          ) : (
            <EmptyState
              icon="other"
              title={editorCopy.loadFailedTitle}
              description={editor.error.message || editorCopy.loadFailedHint}
              actionLabel={editorCopy.retry}
              onActionPress={editor.retry}
            />
          )}
        </View>
      </Screen>
    );
  }

  return (
    // The footer owns the bottom inset, so the screen claims only the top one.
    <Screen padded={false} edges={["top"]}>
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
      {/* The note sits at the bottom of a long form: without this the software
          keyboard covered the very field it was opened for. The scroller
          follows the keyboard's own animation and keeps the focused field a
          `giant` clear of it — the footer's height plus air. */}
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        // A drag puts the system keyboard away, as the in-app pad's own key does.
        keyboardDismissMode="on-drag"
        bottomOffset={theme.spacing.giant}
        contentContainerStyle={styles.scrollContent}
      >
        <AmountHero
          amount={editor.amount}
          sign={view.sign}
          // The phone pad carries the math symbols the expression parser wants;
          // the plain number pad does not.
          keyboard={useKeypad ? null : keyboardType === 0 ? "phone-pad" : "numeric"}
          // The drawn caret belongs to the pad: no pad open, no caret.
          editable={!editor.readOnly && (!useKeypad || keypadShown)}
          onPress={
            useKeypad && !editor.readOnly ? () => setKeypadShown(true) : undefined
          }
        />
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
      </KeyboardAwareScrollView>
      {/* The reference drops the save FAB entirely in the read-only view. */}
      {editor.readOnly ? null : (
        // Save rides above the software keyboard rather than hiding behind it.
        // The footer already pays the home-indicator inset, which the keyboard
        // covers while it is up, so the bar gives that much back on the way.
        <KeyboardStickyView offset={{ closed: 0, opened: insets.bottom }}>
          <ScreenFooter flush={showKeypad}>
            {showKeypad ? (
              <InAppKeypad
                amount={editor.amount}
                onHide={() => {
                  // The pad types no operators, so nothing is ever left pending;
                  // submit still collapses an expression a paste may have left.
                  editor.amount.submit();
                  setKeypadShown(false);
                }}
              />
            ) : null}
            <Button
              label={editorCopy.save}
              variant="primary"
              size="lg"
              fullWidth
              disabled={!editor.canSave}
              loading={editor.saving}
              onPress={editor.save}
            />
          </ScreenFooter>
        </KeyboardStickyView>
      )}

      <EditorSheetHost editor={editor} sheets={sheets} />
    </Screen>
  );
}
