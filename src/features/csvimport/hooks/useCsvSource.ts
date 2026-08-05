import { useCallback, useState } from "react";
import { router } from "expo-router";

import { parseCsv } from "@/lib/csv/parse";

import { useCsvWizardStore } from "./wizardStore";

/** The three ways pasted text fails before there is anything to map. */
const ERRORS = {
  empty: "Paste the contents of a CSV file to continue.",
  unparseable: "That text could not be read as CSV — no columns were found.",
  headerOnly: "The CSV has a header row but no data rows to import.",
} as const;

export type CsvSourceState = {
  text: string;
  error: string | null;
  setText: (next: string) => void;
  clear: () => void;
  submit: () => void;
};

/**
 * Step one: holds the pasted text, parses it on Continue and only advances
 * when the parse produced both columns and rows.
 */
export function useCsvSource(): CsvSourceState {
  const setSource = useCsvWizardStore((state) => state.setSource);
  const [text, setTextValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  const setText = useCallback((next: string) => {
    setTextValue(next);
    setError(null);
  }, []);

  const clear = useCallback(() => {
    setTextValue("");
    setError(null);
  }, []);

  const submit = useCallback(() => {
    if (text.trim() === "") {
      setError(ERRORS.empty);
      return;
    }

    let headers: string[] = [];
    let rows: ReturnType<typeof parseCsv>["rows"] = [];
    try {
      const parsed = parseCsv(text);
      headers = parsed.headers;
      rows = parsed.rows;
    } catch {
      setError(ERRORS.unparseable);
      return;
    }

    if (headers.length === 0) {
      setError(ERRORS.unparseable);
      return;
    }
    if (rows.length === 0) {
      setError(ERRORS.headerOnly);
      return;
    }

    setError(null);
    setSource(headers, rows);
    router.push("/settings/csv-import/preview");
  }, [setSource, text]);

  return { text, error, setText, clear, submit };
}
