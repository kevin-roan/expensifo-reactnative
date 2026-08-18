/**
 * The OS share sheet. Handing a file to it is what puts Drive, Gmail, WhatsApp,
 * Telegram and "Save to Files" in front of the user without this app knowing
 * any of them exist.
 *
 * The module is reached for at the moment of sharing, never at import — see
 * `native.ts`. A build without it reports sharing as unavailable, which is
 * exactly what it is.
 */

import { failFile, FileTaskError } from "./errors";
import { loadSharing } from "./native";

export type ShareDescriptor = {
  uri: string;
  /** Android intent type. */
  mimeType: string;
  /** iOS uniform type identifier for the same file. */
  uti: string;
  dialogTitle: string;
};

/** MIME type and UTI travel together — one file type, two platform names. */
export const FILE_KINDS = {
  csv: { mimeType: "text/csv", uti: "public.comma-separated-values-text" },
  json: { mimeType: "application/json", uti: "public.json" },
} as const;

export type FileKind = keyof typeof FILE_KINDS;

export function isSharingAvailable(): Promise<boolean> {
  const Sharing = loadSharing();
  if (Sharing === null) return Promise.resolve(false);
  return Sharing.isAvailableAsync().catch(() => false);
}

/**
 * Opens the share sheet for a file already on disk.
 *
 * The sheet's own dismissal resolves normally — the platform does not tell us
 * whether anything was picked — so a caller must not claim the file was sent,
 * only that the sheet was opened.
 */
export async function shareFile(descriptor: ShareDescriptor): Promise<void> {
  const Sharing = loadSharing();
  if (Sharing === null || !(await isSharingAvailable())) {
    throw new FileTaskError("Sharing is not available on this device.");
  }

  try {
    await Sharing.shareAsync(descriptor.uri, {
      mimeType: descriptor.mimeType,
      UTI: descriptor.uti,
      dialogTitle: descriptor.dialogTitle,
    });
  } catch (cause) {
    failFile("The share sheet could not be opened.", cause);
  }
}
