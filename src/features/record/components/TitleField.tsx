import { Pressable, View } from "react-native";

import { AppText, TextField } from "@/components/ui";
import type { RecordCategory } from "@/db/repositories/records";
import { useThemedStyles } from "@/theme";

import { editorCopy } from "../copy";
import { useTitleSuggestions } from "../hooks/useTitleSuggestions";
import { createStyles } from "./RecordFields.styles";

type TitleFieldProps = {
  value: string;
  category: RecordCategory | null;
  onChange: (value: string) => void;
};

/** The record's name, with autocomplete over titles already used here. */
export function TitleField({ value, category, onChange }: TitleFieldProps) {
  const styles = useThemedStyles(createStyles);
  const suggestions = useTitleSuggestions(category, value);

  return (
    <View style={styles.field}>
      <TextField
        label={editorCopy.titleLabel}
        placeholder={category?.name ?? editorCopy.titlePlaceholder}
        value={value}
        onChangeText={onChange}
        autoCapitalize="sentences"
      />
      {suggestions.length > 0 ? (
        <View style={styles.suggestions}>
          {suggestions.map((suggestion) => (
            <Pressable
              key={suggestion}
              onPress={() => onChange(suggestion)}
              style={({ pressed }) => [styles.suggestionRow, pressed && styles.pressed]}
            >
              <AppText variant="label" color="textSecondary" numberOfLines={1}>
                {suggestion}
              </AppText>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}
