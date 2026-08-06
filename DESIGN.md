# Expensifo — Design System

Monochrome, typographic, quiet. Black, white and grey only; hierarchy comes from
weight, scale, elevation and spacing — never from hue.

## 1. Principles

1. **Monochrome only.** No brand colour, no semantic red/green. Money direction is
   signalled by an arrow glyph plus a `+`/`−` sign, not by colour.
2. **Platform-honest depth.** iOS gets real translucency (`expo-blur`) and soft
   shadows. Android gets flat, opaque surfaces and Material elevation — stable and
   cheap to scroll.
3. **No gradients.** Depth comes from flat tonal steps (`background` → `surface` →
   `surfaceAlt`), hairlines and elevation. `expo-linear-gradient` stays installed
   but is never imported. A `LinearGradient` in the tree is a bug.
4. **One spacing scale.** Every gap is a token from the 4pt scale. A raw pixel gap
   in a screen file is a bug.
5. **Screens compose, components render.** Screens are layout skeletons made of
   design-system parts. Anything visual and repeated becomes a component.

## 2. Colour tokens

Defined in `src/theme/colors.ts`. Consume via `useTheme().colors.<token>` — never
a literal hex in a screen.

| Token | Role |
| --- | --- |
| `background` | Screen base |
| `backgroundElevated` | Sheets, modals |
| `surface` / `surfaceAlt` / `surfaceSunken` | Cards, tiles, tracks |
| `inverseSurface` / `inverseText` | Hero panels that invert the scheme |
| `border` / `borderStrong` | Hairlines, outlines |
| `text` / `textSecondary` / `textTertiary` / `textDisabled` | Type hierarchy |
| `icon` / `iconMuted` | Glyphs |
| `positive` / `negative` | Money direction (still monochrome) |
| `accent` / `onAccent` | Primary action (pure black on light, pure white on dark) |
| `overlay` | Modal scrim |

Tonal depth replaces gradients: a panel steps one level (`background` → `surface`),
a tile inside it steps one more (`surface` → `surfaceAlt`). Never step twice at once.

## 3. Spacing

`src/theme/tokens.ts` — 4pt base.

| Token | px | Typical use |
| --- | --- | --- |
| `xxs` | 2 | Icon-to-label nudge |
| `xs` | 4 | Inside chips |
| `sm` | 8 | Tight stacks, icon gaps |
| `md` | 12 | Row padding, list item gap |
| `lg` | 16 | Card padding |
| `xl` | 20 | **Screen gutter** |
| `xxl` | 24 | Section gap |
| `xxxl` | 32 | Between blocks |
| `huge` / `giant` | 40 / 56 | Hero padding, scroll tail |

Layout constants: `screenPadding 20`, `sectionGap 24`, `itemGap 12`,
`cardPadding 16`, `headerHeight 56`, `tabBarHeight 64`, `fabSize 60`,
`rowMinHeight 56`.

### The density contract

Spacing is the whole design. These rules are not suggestions — a screen that
breaks one reads cheap, and every screen must follow the same ones.

1. **Gutter is invariant.** `screenPadding` on both edges, on every screen. A
   screen never sets its own horizontal padding, and never overrides the gutter to
   "make room". Full-bleed elements bleed with a negative margin of exactly
   `-screenPadding` and re-pad inside.
2. **Gap, never margin.** Vertical space between siblings comes from `gap` on the
   parent. A `marginBottom` on a list child is a bug — it double-counts against the
   parent's gap and drifts the moment an item is hidden.
3. **Three vertical steps only.** `sectionGap 24` between major blocks,
   `itemGap 12` between sibling rows or cards, `sm 8` inside a single unit (a title
   and its caption). Nothing else. If a gap feels wrong, the hierarchy is wrong.
4. **Breathe at the top, run out at the bottom.** The first block under a header
   starts at `xxl`; every scroll view ends in `giant` so the last row clears the
   tab bar and the FAB.
5. **Padding grows with importance.** Plain row `md` · card `cardPadding 16` ·
   feature or hero card `xl 20` · sheet `xl` with `xxl` above the first control.
6. **44pt minimum touch target**, always — pad or `hitSlop` up to it, never shrink
   a control below it to fit a row.
7. **Optical, not mathematical, centring.** An icon beside text aligns to the text
   baseline box, not the line box; a glyph in a tile is centred on its ink.

## 4. Radius

`xs 6 · sm 10 · md 14 · lg 18 · xl 24 · xxl 32 · pill 999`.
Cards `lg`, tiles/inputs `md`, sheets `xxl`, buttons/chips `pill`.

## 5. Typography — Inter + JetBrains Mono

Two families, vendored as OFL `.ttf` under `assets/fonts` and loaded once in the
root layout. Access only through `<AppText variant="…" />`.

- **Inter** — the entire interface. Neutral, tightly fitted, drawn for screens.
- **JetBrains Mono** — money only. Digits sit in a true column when amounts stack
  in a list, which no proportional face can do.

Never mix them: a mono variant is for an amount, an Inter variant for everything
else. All numeric variants carry `fontVariant: ["tabular-nums"]` so a figure never
reflows as it changes.

| Variant | Family | Size / line | Weight | Tracking |
| --- | --- | --- | --- | --- |
| `amountHero` | Mono | 42 / 50 | Light | −1.6 |
| `display` | Inter | 32 / 38 | Bold | −0.9 |
| `h1` | Inter | 26 / 32 | Bold | −0.7 |
| `h2` | Inter | 21 / 28 | SemiBold | −0.5 |
| `h3` | Inter | 17 / 24 | SemiBold | −0.35 |
| `title` | Inter | 15 / 22 | SemiBold | −0.24 |
| `body` / `bodyMedium` / `bodyStrong` | Inter | 15 / 22 | Regular / Medium / SemiBold | −0.15 |
| `label` / `labelStrong` | Inter | 13 / 18 | Medium / SemiBold | −0.08 |
| `caption` | Inter | 12 / 16 | Regular | 0 |
| `overline` | Inter | 11 / 14, uppercase | SemiBold | +0.9 |
| `amountLarge` | Mono | 26 / 34 | Regular | −1.0 |
| `amount` | Mono | 15 / 22 | Medium | −0.4 |
| `amountSmall` | Mono | 12 / 18 | Regular | −0.3 |
| `button` | Inter | 15 / 20 | SemiBold | −0.2 |

**Optical tracking.** Inter is drawn loose for small sizes, so tracking tightens as
type grows and opens again at `overline`. The values above are the curve — do not
set `letterSpacing` in a screen or component style.

## 6. Iconography

Phosphor (`phosphor-react-native`). Sizes `xs 14 · sm 18 · md 22 · lg 26 · xl 32`.
Weight `regular` for content, `bold` for controls and directional glyphs, `fill`
only for an active tab. Dynamic content refers to icons by key through
`src/components/ui/icons.ts` — screens never import phosphor for data-driven icons.

## 7. Elevation & blur

`elevation.none | low | medium | high` — iOS shadows, Android `elevation`.
`<Surface>` is the frosted panel: `BlurView` on iOS, opaque `surface` on Android.
Blur intensities: `light 24 · medium 40 · heavy 70`.

## 8. Component inventory (`src/components/ui`)

`AppText` · `AmountText` · `Badge` · `BottomSheet` · `Button` · `Card` · `Chip` ·
`Divider` · `EmptyState` · `IconButton` · `IconTile` · `ListRow` ·
`ProgressBar` · `Screen` · `ScreenHeader` · `SearchBar` · `SectionHeader` ·
`SegmentedControl` · `SettingGroup` / `SettingNavRow` / `SettingToggleRow` ·
`StatTile` · `Surface` · `TextField` · `Toggle`.

Button variants: `primary` (accent fill) · `secondary` (surface) · `outline` ·
`ghost` · `destructive` (outlined, monochrome). Sizes `sm 40 · md 50 · lg 58`, pill.

Toggles are the **native** `Switch`, tinted monochrome — never a custom animation.

## 9. Motion

`durations.fast 140 · base 220 · slow 320`. Press feedback is opacity `0.6`.
Disabled is opacity `0.4`.

## 10. Layout patterns

- **Screen header.** `ScreenHeader` is one component with two bodies. On iOS it
  declares the *native* stack header — transparent, no fill, no hairline, no
  blur — and reserves `nativeHeaderHeight 44` below the top safe area for the bar
  it floats over; the system chevron and the pop gesture come free. On Android it
  draws the row itself, `headerHeight 56` tall. Pass `drawn` to force the drawn
  row on a screen with no native stack above it (the four tabs) or whose back
  control changes screen state rather than popping.
- **Home header.** Profile pill over the period row, on the screen background —
  **no fill, no panel, no radius**. Spacing separates it from the list; a tonal
  step there cuts the screen in two. Its controls use the `plain` variant, and
  the profile pill is outlined rather than filled.
- **Content sheet.** Rounded-`xxl` `background` panel that scrolls over the hero.
- **List group.** `SettingGroup` card with `Divider` between `ListRow`s.
- **Grid.** 4-column icon grid — the icon pickers in the category and wallet
  editors. `itemGap` on **both** axes, and a fixed cell box, so a label that wraps
  to two lines cannot change a cell's height. Geometry comes from
  `useIconGridMetrics`, never from a percentage `flexBasis`.
  The categories *tab* is a list, not a grid: its rows carry a usage caption, an
  archived badge and drag-to-reorder, none of which survive a grid.
- **Tab bar.** The platform's own, via `NativeTabs` — four triggers, Home ·
  Wallets · Categories · Settings. iOS keeps the system material; Android is given
  the flat opaque `tabBar` fill, never a blur or a gradient. Adding is not a tab:
  each screen raises its own `FloatingAddButton`.

## 11. Data & content

All copy, amounts, dates and datasets come from `src/placeholders/**`. Types live in
`src/models`. Amounts are pre-formatted strings — the UI never computes or formats
numbers.
