/**
 * Choosing a file with the system picker and reading it as text.
 *
 * The picker is the whole permission story on Android: it hands back a URI the
 * app has been granted for that one file, which is why no storage permission is
 * declared. `copyToCacheDirectory` is left on so the returned URI is readable
 * straight away rather than only for as long as the picker's grant lives.
 *
 * The module is reached for inside `pickTextFile`, never at import — see
 * `native.ts`.
 */

import { FileTaskError } from "./errors";
import { requireDocumentPicker, type DocumentPickerApi } from "./native";
import { readTextFile } from "./storage";

/** What the picker resolves to — named without importing the module for real. */
type PickerResult = Awaited<ReturnType<DocumentPickerApi["getDocumentAsync"]>>;

/** A file the user chose, already read. */
export type PickedTextFile = {
  name: string;
  uri: string;
  text: string;
};

/**
 * Anything larger is refused before it is read: the whole file becomes one
 * JavaScript string, and a statement big enough to matter here is one the
 * device cannot hold twice over.
 */
const MAX_TEXT_BYTES = 8 * 1024 * 1024;

/**
 * MIME types per kind. The lists are deliberately loose — Android content
 * providers routinely report a CSV as `text/plain` or `application/octet-stream`,
 * and a filter that trusts the label makes the user's own file unselectable.
 */
const ACCEPTED_TYPES = {
  csv: [
    "text/csv",
    "text/comma-separated-values",
    "text/tab-separated-values",
    "text/plain",
    "application/csv",
    "application/vnd.ms-excel",
    "application/octet-stream",
  ],
  json: ["application/json", "text/plain", "application/octet-stream"],
} as const;

export type PickableKind = keyof typeof ACCEPTED_TYPES;

/**
 * Opens the picker and reads what came back.
 *
 * Resolves to `null` when the user dismissed the picker: backing out is not an
 * error and must leave the screen exactly as it was. Everything else throws a
 * `FileTaskError` with a sentence fit to show.
 */
export async function pickTextFile(kind: PickableKind): Promise<PickedTextFile | null> {
  const DocumentPicker = requireDocumentPicker();

  let result: PickerResult;
  try {
    result = await DocumentPicker.getDocumentAsync({
      type: [...ACCEPTED_TYPES[kind]],
      multiple: false,
      copyToCacheDirectory: true,
    });
  } catch (cause) {
    throw new FileTaskError("The file picker could not be opened.", cause);
  }

  if (result.canceled) return null;

  const asset = result.assets?.[0];
  if (asset === undefined) {
    throw new FileTaskError("No file was chosen.");
  }
  if (asset.size !== undefined && asset.size > MAX_TEXT_BYTES) {
    throw new FileTaskError("That file is too large to import on this device.");
  }

  const text = await readTextFile(asset.uri);
  if (text.trim() === "") {
    throw new FileTaskError(`${asset.name} is empty.`);
  }

  return { name: asset.name, uri: asset.uri, text };
}
