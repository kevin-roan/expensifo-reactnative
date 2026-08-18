/**
 * Platform file services — the layer between the features and the native
 * filesystem, picker and share modules.
 *
 * Rules for callers: only a view hook talks to this module, never a screen and
 * never a repository. A user dismissing a picker resolves to `null`; anything
 * that genuinely failed throws a `FileTaskError` whose message is already
 * written for a person to read.
 */

export { describeFileError, FileTaskError } from "./errors";

export {
  pickTextFile,
  type PickableKind,
  type PickedTextFile,
} from "./documents";

export {
  readTextFile,
  safeFileName,
  saveToPickedFolder,
  stageForSharing,
  type StoredFile,
} from "./storage";

export {
  FILE_KINDS,
  isSharingAvailable,
  shareFile,
  type FileKind,
  type ShareDescriptor,
} from "./sharing";
