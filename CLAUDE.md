@AGENTS.md

# Expensifo — working rules

Read `DESIGN.md` before touching any UI.

## Scope: UI only

This project is currently in a **UI-only** phase. Allowed output is presentation code:

- JSX view skeletons
- `StyleSheet` / style objects and design tokens
- Layout, spacing, typography, iconography

**Not allowed** anywhere in `src/app`, `src/components`, `src/features`:

- Business logic, calculations, formatting, sorting, filtering, aggregation
- Persistence, queries, network calls, database or repository access
- Global state stores, side effects, subscriptions, timers
- `useState` for anything other than **modal / sheet visibility** (plus the
  tab switch on screens whose other sections would otherwise be unreachable)
- Hooks folders, handler objects, empty placeholder handlers

Controls render in their static, hardcoded state. The only wiring is
`router.push` / `router.back` for navigation and `setVisible` for a sheet:

```tsx
const [filtersVisible, setFiltersVisible] = useState(false);
// …
<IconButton onPress={() => setFiltersVisible(true)} />
<FilterSheet visible={filtersVisible} onClose={() => setFiltersVisible(false)} />
```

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
