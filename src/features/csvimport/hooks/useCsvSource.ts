import { useCallback, useState } from "react";
import { router } from "expo-router";

import { parseCsv } from "@/lib/csv/parse";
import { describeFileError, pickTextFile } from "@/services";

import { useCsvWizardStore } from "./wizardStore";

/** The ways a source fails before there is anything to map. */
const ERRORS = {
  empty: "Paste the contents of a CSV file, or choose one from your device.",
  unparseable: "That text could not be read as CSV — no columns were found.",
  headerOnly: "The CSV has a header row but no data rows to import.",
  file: "That file could not be read.",
} as const;

export type CsvSourceState = {
  text: string;
  error: string | null;
  /** The name of the chosen file, once one has been read. */
  fileName: string | null;
  /** True while the picker is open or its file is being read. */
  picking: boolean;
  setText: (next: string) => void;
  pickFile: () => void;
  submit: () => void;
};

/**
 * Step one: the source. A CSV arrives either as a file the user picks or as
 * text they paste, and both land in the same parse — picking a file fills the
 * box as well, so what will be imported is always visible and editable.
 *
 * Only the parse decides whether the wizard advances: columns and at least one
 * data row, or the step stays put with a reason.
 */
export function useCsvSource(): CsvSourceState {
  const setSource = useCsvWizardStore((state) => state.setSource);
  const [text, setTextValue] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setText = useCallback((next: string) => {
    setTextValue(next);
    setFileName(null);
    setError(null);
  }, []);

  /** Parses `content` and advances, or reports why it cannot. */
  const accept = useCallback(
    (content: string): boolean => {
      let parsed: ReturnType<typeof parseCsv>;
      try {
        parsed = parseCsv(content);
      } catch {
        setError(ERRORS.unparseable);
        return false;
      }

      if (parsed.headers.length === 0) {
        setError(ERRORS.unparseable);
        return false;
      }
      if (parsed.rows.length === 0) {
        setError(ERRORS.headerOnly);
        return false;
      }

      setError(null);
      setSource(parsed.headers, parsed.rows);
      router.push("/settings/csv-import/preview");
      return true;
    },
    [setSource],
  );

  const submit = useCallback(() => {
    if (text.trim() === "") {
      setError(ERRORS.empty);
      return;
    }
    accept(text);
  }, [accept, text]);

  const pickFile = useCallback(() => {
    setPicking(true);
    setError(null);
    void (async () => {
      try {
        const picked = await pickTextFile("csv");
        // A dismissed picker leaves the step exactly as it was.
        if (picked === null) return;
        setTextValue(picked.text);
        setFileName(picked.name);
        accept(picked.text);
      } catch (cause) {
        setError(describeFileError(cause, ERRORS.file));
      } finally {
        setPicking(false);
      }
    })();
  }, [accept]);

  return { text, error, fileName, picking, setText, pickFile, submit };
}
