/**
 * The file side of a backup: the same payload `backup.ts` stores as a row,
 * rendered as a document to share or save, and read back from one the user
 * picked.
 *
 * This module knows the file's NAME and its TEXT and nothing else — no writing,
 * no picker, no share sheet. Those belong to `src/services`, which a view hook
 * calls with what it gets from here. That split is what keeps a repository free
 * of platform APIs.
 */

import Constants from "expo-constants";

import {
  applyBackupPayload,
  buildBackupPayload,
  parseBackupPayload,
  type RestoreSummary,
} from "./backup";
import { queryFirst } from "@/db/client";

/**
 * The suffix every backup file carries, matching the reference application's
 * `MANDATORY_BACKUP_SUFFIX`. It is what makes a backup recognisable in a
 * folder full of downloads, and what a restore looks for.
 */
export const BACKUP_FILE_SUFFIX = "obackup.json";

/** The document a caller is handed to write out. */
export type BackupDocument = {
  fileName: string;
  json: string;
};

const pad = (value: number): string => String(value).padStart(2, "0");

/** `2026-08-18T14-05-33` — sortable, and legal in a filename on every platform. */
function stamp(now: Date): string {
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
  return `${date}T${time}`;
}

const appVersion = (): string => Constants.expoConfig?.version ?? "0";

/**
 * `expensifo_1.0.0_2026-08-18T14-05-33_obackup.json`.
 *
 * The version is in the name because a payload is only guaranteed to be
 * readable by the build that wrote it or a later one; without it, a restore
 * that fails gives the user nothing to go on.
 */
export function backupFileName(now: Date = new Date()): string {
  return `expensifo_${appVersion()}_${stamp(now)}_${BACKUP_FILE_SUFFIX}`;
}

/**
 * The document for a stored backup, or — when `id` is null — for a fresh dump
 * of the database as it stands right now.
 */
export async function buildBackupDocument(
  id: number | null = null,
): Promise<BackupDocument> {
  if (id === null) {
    const now = new Date();
    return {
      fileName: backupFileName(now),
      json: JSON.stringify(await buildBackupPayload(now), null, 2),
    };
  }

  const row = await queryFirst<
    { payload: string; created_at: number },
    { payload: string; createdAt: number }
  >("SELECT payload, created_at FROM backups WHERE id = ?", [id], (r) => ({
    payload: r.payload,
    createdAt: r.created_at,
  }));
  if (row === null) throw new Error("Backup not found.");

  return {
    fileName: backupFileName(new Date(row.createdAt)),
    // Re-serialised through the parser so an exported file is always the
    // current shape, whatever build wrote the row.
    json: JSON.stringify(parseBackupPayload(row.payload), null, 2),
  };
}

/**
 * Restores from the text of a picked file.
 *
 * The reference application can encrypt a backup, which turns the file into
 * base64 rather than JSON. This build has no crypto and never will, so such a
 * file is refused by name rather than failing as "corrupted" — the two are very
 * different things to be told.
 */
export async function restoreBackupFromText(text: string): Promise<RestoreSummary> {
  const trimmed = text.trim();
  if (trimmed === "") throw new Error("That backup file is empty.");

  if (!trimmed.startsWith("{")) {
    throw new Error(
      "That backup file is encrypted. Encrypted backups cannot be restored here.",
    );
  }

  let payload;
  try {
    payload = parseBackupPayload(trimmed);
  } catch (cause) {
    const known = cause instanceof Error && cause.message === "That file is not a backup.";
    throw new Error(
      known
        ? "That file is not a backup."
        : "That backup file could not be read — it may be damaged.",
    );
  }

  return applyBackupPayload(payload);
}
