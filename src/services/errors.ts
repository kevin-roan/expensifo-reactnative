/**
 * One error type for everything the file services can fail at.
 *
 * The native modules throw whatever their platform threw — an `NSError`
 * description, a Java exception message, sometimes a bare string. None of that
 * belongs in front of a user, so every service below catches and re-throws a
 * `FileTaskError` carrying a sentence a screen can render as-is, with the
 * original kept on `cause` for a log.
 */
export class FileTaskError extends Error {
  readonly cause: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = "FileTaskError";
    this.cause = cause;
  }
}

/** The message to show for a failure, whether or not it is one of ours. */
export function describeFileError(cause: unknown, fallback: string): string {
  if (cause instanceof FileTaskError) return cause.message;
  return fallback;
}

/** Wraps any thrown value in a `FileTaskError` with a user-facing sentence. */
export function failFile(message: string, cause: unknown): never {
  throw new FileTaskError(message, cause);
}
