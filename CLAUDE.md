@AGENTS.md

# Expensifo — working rules

Read `DESIGN.md` before touching any UI.

## Scope: a working app on SQLite

The UI-only phase is over. The app is fully functional against a local SQLite
database — logic, queries, stores and effects are expected, in their proper layer.

**Layering.** Each layer talks only to the one below it:

| Layer | Lives in | May contain |
| --- | --- | --- |
| Screens & components | `src/features/*/screens`, `components`, `src/components` | presentation only |
| View hooks | `src/features/*/hooks` | domain → view model, formatting |
| Repositories | `src/db/repositories` | the only place raw SQL is written |
| Client | `src/db` | connection, migrations, seed, invalidation |

Repositories return **domain** models: camelCase, numeric amounts, `Date` objects.
View hooks map those onto the **pre-formatted** view models components consume
(`amountLabel`, `dateLabel`). No SQL in a screen; no `Intl` in a repository.

Reads go through `useDbQuery(fn, topics, deps)`; writes call
`invalidateWithCascade(topic)` from `src/db/events` so dependent screens refetch.

## Dependencies

Do not add packages — nothing that needs a native prebuild, which is every native
module. Notably absent, so unavailable: filesystem, document picker, clipboard,
sharing, crypto, and any date library. Consequences, already decided:

- Backups are rows in the `backups` table, not files. No export, share or encryption.
- CSV import reads pasted text, not a picked file.
- Dates use `Intl` + `Date` with calendar-field arithmetic (`new Date(y, m, d + n)`),
  never millisecond addition, so DST cannot shift a boundary.

## Scope: the reference app

Every screen, tab and control must exist in `referrence-frontend-flutter/lib`.
Only the visual language is ours — never invent a screen or a feature.
Tabs are Home (records) · Wallets · Categories · Settings.

## Data

- Every hardcoded value — copy, amount, date, list, chart series — lives in
  `src/placeholders/**` and is imported from there.
- Shapes are typed in `src/models`.
- Amounts and dates are **pre-formatted strings**. The UI never formats or computes.

## Structure

- No component or screen file over ~200 lines; hard ceiling 250. Split into
  sub-components under the feature's `components/` folder before growing past it.
- Extract view state into a hook in the feature's `hooks/` folder (`useXxx`) when a
  screen holds more than two pieces of state.
- Styles for a screen or component go in a sibling `*.styles.ts` exporting a
  `createStyles(theme)` factory, consumed with `useThemedStyles`.
- Reusable visuals go in `src/components/ui` and are exported from its barrel.

## Design system

- Never hardcode a colour, font size, radius or pixel gap. Use `useTheme()` tokens.
- Text renders through `<AppText variant>`; icons come from Phosphor
  (`phosphor-react-native`), dynamic ones via `src/components/ui/icons.ts`.
- Font is Poppins (`@expo-google-fonts/poppins`), loaded in the root layout.
- iOS may use blur and gradients (`Surface`, `GradientView`); Android stays flat and
  opaque. Branch with `Platform.OS`, never ship an expensive Android blur.
- Toggles are the native `Switch` via `<Toggle>`.
- Theme is black-and-white monochrome. No hue, ever.

## Expo

Expo SDK 57 with expo-router. Check the versioned docs at
https://docs.expo.dev/versions/v57.0.0/ before using an API.
