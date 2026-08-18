/**
 * The native modules the file services stand on, resolved when a file action
 * runs rather than when this module is imported.
 *
 * `expo-file-system`, `expo-document-picker` and `expo-sharing` each call
 * `requireNativeModule` at the top of their entry file, so importing one from
 * the top of a service put that call on the launch path — the records tab
 * imports the CSV export hook, which imports the services barrel. A build
 * compiled before those packages were added has no such native module, so the
 * throw landed during bundle evaluation and the app died before its first
 * screen: no error sheet, no empty state, nothing to read.
 *
 * Requiring them from inside a function moves that failure to the button that
 * needs the module, where it is a sentence a screen can show. The app still
 * boots on a stale development build; only the file actions report themselves
 * unavailable until it is rebuilt.
 */

import { FileTaskError } from "./errors";

export type FileSystemApi = typeof import("expo-file-system");
export type DocumentPickerApi = typeof import("expo-document-picker");
export type SharingApi = typeof import("expo-sharing");

/** A `Directory` instance, nameable without importing the module for real. */
export type FsDirectory = InstanceType<FileSystemApi["Directory"]>;

/**
 * What a missing module says. It names the cause — the installed build, not
 * the device or the file — because that is the only thing that can be fixed.
 */
const NOT_IN_BUILD = "This build of the app was made without file support.";

/**
 * `undefined` means "not tried yet"; `null` means "tried, and this build does
 * not have it". The failure is cached too — a module that threw once will
 * throw every time, and retrying it on every press is just slower.
 */
let fileSystem: FileSystemApi | null | undefined;
let documentPicker: DocumentPickerApi | null | undefined;
let sharing: SharingApi | null | undefined;

/** The filesystem module, or null on a build without it. */
function loadFileSystem(): FileSystemApi | null {
  if (fileSystem === undefined) {
    try {
      // Deliberate: an `import` runs at module load, which is the whole bug.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      fileSystem = require("expo-file-system") as FileSystemApi;
    } catch {
      fileSystem = null;
    }
  }
  return fileSystem;
}

/** The document picker module, or null on a build without it. */
function loadDocumentPicker(): DocumentPickerApi | null {
  if (documentPicker === undefined) {
    try {
      // Deliberate: an `import` runs at module load, which is the whole bug.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      documentPicker = require("expo-document-picker") as DocumentPickerApi;
    } catch {
      documentPicker = null;
    }
  }
  return documentPicker;
}

/** The sharing module, or null on a build without it. */
export function loadSharing(): SharingApi | null {
  if (sharing === undefined) {
    try {
      // Deliberate: an `import` runs at module load, which is the whole bug.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      sharing = require("expo-sharing") as SharingApi;
    } catch {
      sharing = null;
    }
  }
  return sharing;
}

/** The filesystem module, or a `FileTaskError` naming why there is none. */
export function requireFileSystem(): FileSystemApi {
  const module = loadFileSystem();
  if (module === null) throw new FileTaskError(NOT_IN_BUILD);
  return module;
}

/** The document picker module, or a `FileTaskError` naming why there is none. */
export function requireDocumentPicker(): DocumentPickerApi {
  const module = loadDocumentPicker();
  if (module === null) throw new FileTaskError(NOT_IN_BUILD);
  return module;
}
