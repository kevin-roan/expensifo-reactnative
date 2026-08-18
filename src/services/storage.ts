/**
 * Writing text out to the filesystem.
 *
 * Two destinations, and the difference matters. `stageForSharing` writes into a
 * cache subfolder — the share sheet only needs the file to exist long enough
 * for the receiving app to copy it, and the system may reclaim the folder
 * afterwards. `saveToPickedFolder` writes into a folder the user chose through
 * the platform's own picker, which is the only way to put a file somewhere
 * durable without asking for a storage permission: the grant travels with the
 * picked folder, so `READ_/WRITE_EXTERNAL_STORAGE` stay blocked in app.json.
 *
 * Nothing above this module imports `expo-file-system`, and this module only
 * reaches for it inside a function — see `native.ts` for why that matters.
 */

import { failFile, FileTaskError } from "./errors";
import { requireFileSystem, type FsDirectory } from "./native";

/** A file that now exists on disk. */
export type StoredFile = {
  /** The name it was actually written under. */
  name: string;
  uri: string;
};

/** The cache subfolder every outgoing file is staged in. */
const OUTBOX = "outbox";

/**
 * Anything a filesystem could object to becomes an underscore, and the name
 * is capped well under the shortest platform limit. The hyphen deliberately
 * survives: it is what the timestamp in a backup name is built from. A name
 * is never allowed to become empty, which would write to the folder itself.
 */
export function safeFileName(name: string, fallback: string): string {
  const cleaned = name
    .replace(/[/\\?%*:|"<>\s]/g, "_")
    .replace(/^\.+/, "")
    .slice(0, 120);
  return cleaned === "" ? fallback : cleaned;
}

/**
 * Writes `text` into the app's cache outbox, replacing any earlier file of the
 * same name so a second export never accumulates copies. The returned URI is
 * what `shareFile` is given.
 */
export function stageForSharing(name: string, text: string): StoredFile {
  const fileName = safeFileName(name, "expensifo-export.txt");
  const { Directory, File, Paths } = requireFileSystem();
  try {
    const folder = new Directory(Paths.cache, OUTBOX);
    if (!folder.exists) folder.create({ intermediates: true, idempotent: true });

    const file = new File(folder, fileName);
    if (file.exists) file.delete();
    file.create({ intermediates: true, overwrite: true });
    file.write(text);
    return { name: file.name, uri: file.uri };
  } catch (cause) {
    return failFile("The file could not be written to this device.", cause);
  }
}

/** True when the thrown value is the picker reporting that the user backed out. */
function isCancellation(cause: unknown): boolean {
  const code = (cause as { code?: unknown } | null)?.code;
  const message = cause instanceof Error ? cause.message : String(cause ?? "");
  return /cancel/i.test(message) || /cancel/i.test(String(code ?? ""));
}

/**
 * Asks for a folder, then writes the file into it. Resolves to `null` when the
 * user dismissed the picker — a cancellation is not a failure, and the caller
 * is expected to say nothing rather than raise an error.
 */
export async function saveToPickedFolder(
  name: string,
  text: string,
  mimeType: string,
): Promise<StoredFile | null> {
  const fileName = safeFileName(name, "expensifo-export.txt");
  const { Directory } = requireFileSystem();

  let folder: FsDirectory;
  try {
    folder = await Directory.pickDirectoryAsync();
  } catch (cause) {
    if (isCancellation(cause)) return null;
    throw new FileTaskError("No folder was chosen, so nothing was saved.", cause);
  }

  try {
    const file = folder.createFile(fileName, mimeType);
    file.write(text);
    return { name: file.name, uri: file.uri };
  } catch (cause) {
    return failFile("The file could not be written to that folder.", cause);
  }
}

/** Reads a file's whole contents as text. */
export async function readTextFile(uri: string): Promise<string> {
  const { File } = requireFileSystem();
  try {
    return await new File(uri).text();
  } catch (cause) {
    return failFile("That file could not be read.", cause);
  }
}
