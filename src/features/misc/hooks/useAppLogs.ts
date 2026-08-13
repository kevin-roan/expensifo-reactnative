import { useMemo, useSyncExternalStore } from "react";

import { useAppLocale } from "@/store/preferences";

import {
  getLogEntries,
  installConsoleCapture,
  subscribeToLogs,
  type AppLogLevel,
} from "../logging";

installConsoleCapture();

/** One log line as the screen renders it — time already formatted. */
export type LogListItem = {
  id: number;
  level: AppLogLevel;
  levelLabel: string;
  timeLabel: string;
  message: string;
};

const LEVEL_LABELS: Record<AppLogLevel, string> = {
  info: "Info",
  warning: "Warning",
  error: "Error",
};

/** The captured log entries, newest first, mapped to view models. */
export function useAppLogs(): LogListItem[] {
  const entries = useSyncExternalStore(subscribeToLogs, getLogEntries, getLogEntries);
  const locale = useAppLocale();

  const timeFormat = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    [locale],
  );

  return useMemo(
    () =>
      entries.map((entry) => ({
        id: entry.id,
        level: entry.level,
        levelLabel: LEVEL_LABELS[entry.level],
        timeLabel: timeFormat.format(entry.timestamp),
        message: entry.message,
      })),
    [entries, timeFormat],
  );
}
