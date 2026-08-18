@AGENTS.md

# Expensifo — working rules

Read `DESIGN.md` before touching any UI.

## Scope: a working app on SQLite

The UI-only phase is over. The app is fully functional against a local SQLite
database — logic, queries, stores and effects are expected, in their proper layer.

**Layering.** Each layer talks only to the one below it:

| Layer                | Lives in                                                 | May contain                                |
| -------------------- | -------------------------------------------------------- | ------------------------------------------ |
| Screens & components | `src/features/*/screens`, `components`, `src/components` | presentation only                          |
| View hooks           | `src/features/*/hooks`                                   | domain → view model, formatting            |
| Repositories         | `src/db/repositories`                                    | the only place raw SQL is written          |
| Client               | `src/db`                                                 | connection, migrations, seed, invalidation |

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
Tabs are Home (records) · Categories · Settings.

## Data

- Content comes from the database through the layering above — `src/placeholders/**`
  is gone. Fixed copy lives beside the feature that shows it (`copy.ts`).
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
- Fonts are vendored under `assets/fonts` and catalogued in `src/theme/fonts.ts`
  (Inter and JetBrains Mono are the defaults); the root layout loads the whole
  catalogue via `expo-font`, and the family is a preference — see DESIGN.md.
- iOS may use blur and gradients (`Surface`, `GradientView`); Android stays flat and
  opaque. Branch with `Platform.OS`, never ship an expensive Android blur.
- Toggles are the native `Switch` via `<Toggle>`.
- Theme is monochrome by default. Hue arrives only through a theme skin
  (`themeColor`), and only through the `accent` / surface tokens — never as a
  literal in a screen, and never as the only carrier of a meaning.

## Expo

Expo SDK 57 with expo-router. Check the versioned docs at
https://docs.expo.dev/versions/v57.0.0/ before using an API.

You are working as a private coding assistant for this project.

## Privacy and Workspace Rules

- Do NOT create a Claude Project.
- Do NOT create, modify, or use Claude Artifacts.
- Do NOT create canvases, documents, or other persistent Claude-side workspace objects.
- Do NOT create files or resources outside the project's actual working directory.
- Do NOT publish, share, or expose project information through Claude-specific sharing features.
- Do NOT recommend or suggest creating a Claude Project, Artifact, Canvas, or similar persistent workspace unless explicitly requested by the user.
- Keep all work confined to the existing project and its local files.
- Treat the conversation as a temporary working session.
- Do not create additional persistent organization or documentation structures in Claude's interface.
- If a task can be completed directly in the codebase, do it directly rather than creating an Artifact or other Claude workspace object.

## Communication Rules

- Do not announce or advertise the use of Claude-specific workspace features.
- Do not create unnecessary summaries, documents, plans, or artifacts as separate Claude objects.
- Prefer direct edits, code changes, terminal commands, and concise explanations.
- Only create something persistent outside the project when the user explicitly asks for it.

## Development Behavior

- Work directly with the existing repository.
- Inspect the existing code before making changes.
- Preserve the project's existing architecture and conventions.
- Make the smallest reasonable changes required for the task.
- Do not introduce unrelated files or tooling.
- Do not create temporary files unless they are necessary for the task.
- If a task requires a generated file, place it inside the project repository rather than using a Claude Artifact.

## Default Rule

When uncertain whether something should be created as a Claude-specific persistent object or handled directly in the project, always choose the project-local/direct approach.

Never create Claude Projects, Artifacts, Canvases, or other Claude workspace objects unless the user explicitly requests one.
