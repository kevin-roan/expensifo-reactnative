/**
 * Where the app sends a user who wants help, wants to write in, or wants to
 * leave a review.
 *
 * These are deliberately empty. The reference app's own destinations used to be
 * hardcoded here — its support site, its author's mailbox, its Play Store
 * listing — which meant this product shipped links pointing at somebody else's.
 * Fill each one in when Expensifo has its own, and the control that uses it
 * appears; until then every screen that offers one simply leaves it out rather
 * than opening a dead link.
 */
export type SupportLinks = {
  /** Support / contribute page. */
  supportUrl: string | null;
  /** Mailbox for direct feedback. */
  email: string | null;
  /** Store listing, for the "rate the app" action. */
  storeUrl: string | null;
  /** Privacy policy, linked from Settings → Info. */
  privacyPolicyUrl: string | null;
};

export const supportLinks: SupportLinks = {
  supportUrl: null,
  email: null,
  storeUrl: null,
  privacyPolicyUrl: null,
};

/** True when nothing is configured, so a screen can say so once. */
export const hasSupportLinks = (links: SupportLinks): boolean =>
  links.supportUrl !== null || links.email !== null || links.storeUrl !== null;
