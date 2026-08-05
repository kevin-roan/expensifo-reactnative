/**
 * Copy for the keyboard, feedback, contributors and about screens.
 * Imported directly by `src/features/misc` — not re-exported from the barrel.
 */

export const keyboardCopy = {
  previewCaption: "Preview",
  modeGroupTitle: "Amount entry",
  behaviourGroupTitle: "Behaviour",
  operatorsRow: {
    title: "Show calculator operators",
    subtitle: "Add +, −, × and ÷ beside the number pad",
  },
  hapticsRow: {
    title: "Haptic feedback on keys",
    subtitle: "A short tap each time a key is pressed",
  },
  bigKeysRow: {
    title: "Big keys",
    subtitle: "Taller keys for one-handed entry",
  },
};

export const feedbackCopy = {
  intro:
    "Tell us what is working and what is not. Every message is read by the people who build Expensifo.",
  topicsLabel: "What is this about?",
  messageLabel: "Your message",
  messagePlaceholder: "Describe what happened, or the idea you have in mind…",
  emailLabel: "Email (optional)",
  emailPlaceholder: "So we can reply",
  diagnosticsRow: {
    title: "Attach diagnostic info",
    subtitle: "App version, device model and locale",
  },
  submitLabel: "Send feedback",
  linksTitle: "Other ways to reach us",
  links: {
    github: { label: "Open an issue on GitHub", value: "github.com/expensifo" },
    rate: { label: "Rate the app", value: "App Store" },
    community: { label: "Join the community", value: "Matrix · Telegram" },
  },
};

export const contributorsCopy = {
  intro:
    "Expensifo is built by volunteers around the world — code, design, translations and testing. Thank you.",
  listTitle: "People",
  footerTitle: "Want to help?",
  footerBody:
    "Pick up a good-first-issue, improve a translation, or open a pull request. Everything happens in the open.",
  footerActionLabel: "Contribute on GitHub",
};

export const aboutCopy = {
  appName: "Expensifo",
  tagline: "Quiet, offline-first expense tracking.",
  linksTitle: "Learn more",
  contributorsLabel: "Contributors",
  links: {
    website: { label: "Website", value: "expensifo.app" },
    privacy: { label: "Privacy policy", value: "No tracking" },
    licenses: { label: "Licenses", value: "Open source" },
    source: { label: "Source code", value: "GitHub" },
  },
  footer: "Made with care, no ads, no accounts, no analytics.",
};
