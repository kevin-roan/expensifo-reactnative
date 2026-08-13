/**
 * A tiny in-app log buffer backing the Logs screen — the counterpart of the
 * reference's log history. Warnings and errors that reach the console are
 * captured here so the screen has something real to show; nothing is written
 * to disk and the buffer resets with the process.
 */

export type AppLogLevel = "info" | "warning" | "error";

export type AppLogEntry = {
  id: number;
  level: AppLogLevel;
  message: string;
  timestamp: Date;
};

const MAX_ENTRIES = 200;

let nextId = 1;
let entries: readonly AppLogEntry[] = [];
const listeners = new Set<() => void>();

/** Appends an entry, newest first, and notifies subscribers. */
export function appendLog(level: AppLogLevel, message: string): void {
  const entry: AppLogEntry = { id: nextId++, level, message, timestamp: new Date() };
  entries = [entry, ...entries].slice(0, MAX_ENTRIES);
  for (const listener of listeners) listener();
}

export function subscribeToLogs(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getLogEntries(): readonly AppLogEntry[] {
  return entries;
}

const toText = (parts: unknown[]): string =>
  parts
    .map((part) =>
      typeof part === "string"
        ? part
        : part instanceof Error
          ? part.message
          : JSON.stringify(part),
    )
    .join(" ");

let captureInstalled = false;

/** Mirrors console warnings and errors into the buffer. Installed once. */
export function installConsoleCapture(): void {
  if (captureInstalled) return;
  captureInstalled = true;

  const originalWarn = console.warn.bind(console);
  const originalError = console.error.bind(console);

  console.warn = (...parts: unknown[]) => {
    appendLog("warning", toText(parts));
    originalWarn(...parts);
  };
  console.error = (...parts: unknown[]) => {
    appendLog("error", toText(parts));
    originalError(...parts);
  };
}
