# Expensifo — Design System

Monochrome, typographic, quiet. Hierarchy comes from weight, scale, elevation and
spacing — never from hue. Colour is a **skin** the user may switch on; it tints
the same design, it does not become the design.

## 1. Principles

1. **Monochrome by default.** The shipped look is black, white and grey: no brand
   colour, and money direction signalled by an arrow glyph plus a `+`/`−` sign
   rather than by colour. A colour skin adds hue *to* that signal and never
   replaces it — the arrow stays, so the app still reads with the colour off, or
   for anyone who cannot tell its green from its red.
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
| `positive` / `negative` | Money direction (monochrome under a mono skin, semantic under a colour one) |
| `accent` / `onAccent` | Primary action (black/white under a mono skin, the hue under a colour one) |
| `accentSoft` | Quiet accent wash — a fill that reads as accent without carrying a label |
| `seriesFrom` / `seriesTo` | The two ends of every chart's category ramp |
| `overlay` | Modal scrim |

Tonal depth replaces gradients: a panel steps one level (`background` → `surface`),
a tile inside it steps one more (`surface` → `surfaceAlt`). Never step twice at once.

### Skins

`themeColor` picks a skin — three monochrome tones (default, soft, high contrast)
then the colours, in `THEME_SKINS`. **The stored value is the array position, so a
skin is only ever appended.**

A colour skin is derived from one seed hue by `src/theme/tint.ts`; nothing is
hand-picked but the seed. Every surface is that hue mixed 3–8% into the
monochrome token it replaces, so a background is unmistakably warm or cool
without competing with the type on it, and the accent stays the only saturated
colour on a screen. Its lightness is walked until it clears 3.4:1 against the
scheme, because one fixed lightness cannot serve both yellow and violet;
`onAccent` is whichever of black and white reads on the result.

Two rules follow, and they are what keep a skin from becoming a second design:

- **A screen never branches on the skin.** Every tonal step, every gap and every
  type variant is identical in all of them. If a screen needs to know which skin
  is on, a token is missing.
- **A skin only tints.** It never changes a radius, a weight, a spacing step or
  what an element means. `positive`/`negative` are the one pair a colour skin
  re-points, and to a fixed green/red — not to the accent, because "money went
  out" is not the user's choice to theme.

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

Layout constants: `screenPadding 20`, `sectionGap 24`, `itemGap 12`, `labelGap 2`,
`cardPadding 16`, `headerHeight 56`, `tabBarHeight` (49 iOS / 80 Android), `fabSize 60`,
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
3. **Four vertical steps only.** `sectionGap 24` between major blocks,
   `itemGap 12` between sibling rows or cards, `sm 8` between a label and the
   control it names, and `labelGap 2` between two stacked lines of text that are
   one object — a title over its caption, a field label over its value. Nothing
   else. If a gap feels wrong, the hierarchy is wrong.
   The last two are not interchangeable: 8pt between an 18pt caption line box
   and a 22pt title line box reads as two separate things, which is exactly what
   a row's two lines are not.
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

**Continuous corners.** Every real corner carries `borderCurve: theme.borderCurve`
— the iOS squircle, which Android ignores. It is a token rather than a literal so
one platform check governs the whole app, and it belongs beside every
`borderRadius` that is not a `pill`: a semicircle is already continuous, and
setting it there does nothing but suggest the two shapes differ. A rounded box
without it is a bug.

## 5. Typography — a sans for the interface, a mono for money

Two roles, never more. Every face is vendored under `assets/fonts` as a static
per-weight file and registered once in the root layout from the catalogue in
`src/theme/fonts.ts` — never a variable font, which Android renders unreliably.
Access only through `<AppText variant="…" />`.

- **The interface face** — everything that is not an amount. Ships as Inter, the
  default: neutral, tightly fitted, drawn for screens. IBM Plex Sans, Roboto,
  Space Grotesk and Readex Pro are the alternatives, plus the mono face for
  anyone who wants it everywhere.
- **The money face** — amounts only. Ships as JetBrains Mono; IBM Plex Mono and
  Source Code Pro are the alternatives. All three are monospaced, so digits sit
  in a true column when amounts stack in a list, which no proportional face can.

Both are preferences (`appFont`, `amountFont`), resolved by the theme — a screen
never names a family, and the table below is the same scale in whichever family
is in force: a family is a skin over the scale, never a second one. Where a
family draws no SemiBold, the catalogue points that role at its nearest weight,
once, so no variant has to know.

Never mix the roles: a mono variant is for an amount, an interface variant for
everything else. All numeric variants carry `fontVariant: ["tabular-nums"]` so a figure never
reflows as it changes.

Below, "UI" is the interface family and "Mono" the money one.

| Variant | Family | Size / line | Weight | Tracking |
| --- | --- | --- | --- | --- |
| `amountHero` | Mono | 42 / 50 | Light | −1.6 |
| `amountHeroSymbol` | Mono | 32 / 38 | Light | −1.2 |
| `display` | UI | 32 / 38 | Bold | −0.9 |
| `h1` | UI | 26 / 32 | Bold | −0.7 |
| `h2` | UI | 21 / 28 | SemiBold | −0.5 |
| `h3` | UI | 17 / 24 | SemiBold | −0.35 |
| `title` | UI | 15 / 22 | SemiBold | −0.24 |
| `body` / `bodyMedium` / `bodyStrong` | UI | 15 / 22 | Regular / Medium / SemiBold | −0.15 |
| `label` / `labelStrong` | UI | 13 / 18 | Medium / SemiBold | −0.08 |
| `caption` | UI | 12 / 16 | Regular | 0 |
| `overline` | UI | 11 / 14, uppercase | SemiBold | +0.9 |
| `amountLarge` | Mono | 26 / 34 | Regular | −1.0 |
| `amount` | Mono | 15 / 22 | Medium | −0.4 |
| `amountSmall` | Mono | 12 / 18 | Regular | −0.3 |
| `button` | UI | 15 / 20 | SemiBold | −0.2 |

**Optical tracking.** A screen sans is drawn loose for small sizes, so tracking tightens as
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
`Divider` · `EmptyState` · `FieldRow` / `FieldValue` / `FieldSeparator` ·
`IconButton` · `IconTile` · `ListRow` · `ProgressBar` · `Screen` ·
`ScreenFooter` · `ScreenHeader` · `SearchBar` · `SectionHeader` ·
`SegmentedControl` · `SettingGroup` / `SettingNavRow` / `SettingToggleRow` ·
`StatTile` · `Surface` · `TextField` · `Toggle`.

**Rows are one shape.** `ListRow` and `FieldRow` share their geometry to the
pixel — `rowMinHeight`, `md` vertical padding, `md` gap, a `sm` `IconTile` in the
leading slot — because they sit inside the same grouped card. `ListRow` is a row
that states a value; `FieldRow` is a row that holds one or two `FieldValue`
columns, each a label over the value it holds. Neither ever leads with a bare
icon: a tile beside an untiled glyph in one group is the fastest way to make a
form look unfinished. A rule between such rows is `<Divider inset />`, so it
starts where the labels do.

**`ScreenFooter` owns the pinned action bar** — the gutter, the hairline, the
opaque fill and the home-indicator inset. A screen that uses it takes only the
`top` safe-area edge, so the bottom inset is counted exactly once, and no screen
writes a `footer` style of its own.

Button variants: `primary` (accent fill) · `secondary` (surface) · `outline` ·
`ghost` · `destructive` (outlined, never a filled red). Sizes `sm 40 · md 50 · lg 58`, pill.

Toggles are the **native** `Switch`, tinted with `accent` — never a custom animation.

## 9. Motion

`durations.fast 140 · base 220 · slow 320`. Press feedback is opacity `0.6`.
Disabled is opacity `0.4`.

## 10. Layout patterns

- **Screen header.** `ScreenHeader` is one component with two bodies. On iOS it
  declares the *native* stack header — transparent, no fill, no hairline, no
  blur — and reserves `nativeHeaderHeight 44` below the top safe area for the bar
  it floats over; the system chevron and the pop gesture come free. On Android it
  draws the row itself, `headerHeight 56` tall. Pass `drawn` to force the drawn
  row on a screen with no native stack above it (the three tabs) or whose back
  control changes screen state rather than popping.
- **Home header.** The action row over the period row, on the screen background —
  **no fill, no panel, no radius**. Spacing separates it from the list; a tonal
  step there cuts the screen in two. Its controls use the `plain` variant.
- **Tab heroes carry no fill.** A panel behind a hero puts the list under it
  inside a container it does not belong to, and the tonal step reads as a seam
  across the screen. Scale and space carry the hierarchy; `sectionGap` separates
  the hero from the list. A screen paints a surface only where something is
  genuinely a *card* — a grouped field list, a tile — never to decorate a region
  of the background.
- **Amount hero.** The record editor leads with the amount at `amountHero`
  scale, in one frame: the sign at `amountHeroSymbol` in `textSecondary` and the
  figure. Both sit on one baseline in the mono face — the sign is part of the
  amount, never a footnote pinned to it. The keyboard preference chooses what fills the figure's slot — the
  in-app keypad's display or a system-keyboard input — and changes nothing else.
  A preference must never change the shape of a screen.
- **Content sheet.** Rounded-`xxl` `background` panel that scrolls over the hero.
- **List group.** `SettingGroup` card with `Divider` between `ListRow`s.
- **Grid.** Every icon grid — the category icon picker, the
  add-record category grid — takes `itemGap` on **both** axes and a fixed cell
  box, so a label that wraps to two lines cannot change a cell's height and a
  part-filled last row lines up with the columns above it. Geometry comes from
  `src/hooks/useIconGridMetrics`, never from a percentage `flexBasis`.
  The categories *tab* is a list, not a grid: its rows carry a usage caption, an
  archived badge and drag-to-reorder, none of which survive a grid.
- **Tab bar.** The platform's own, via `NativeTabs` — three triggers, Home ·
  Categories · Settings. iOS keeps the system material; Android is given
  the flat opaque `tabBar` fill, never a blur or a gradient. Adding is not a tab:
  one `FloatingAddButton` sits beside the navigator in `(tabs)/_layout`, so it
  never re-enters with a tab change. Screens publish what it does — and whether
  it shows — through `useTabFab`; Settings gives it up with `useNoTabFab`.

## 11. Data & content

Content comes from the database, through the layering in CLAUDE.md: repositories
in `src/db/repositories` return domain models, and a feature's view hook maps
those onto the view models its components consume. Types live in `src/models`.

Amounts and dates reach a component as **pre-formatted strings** (`amountLabel`,
`dateLabel`) — the UI never computes or formats a number. `Intl` belongs in
`src/lib/format`, never in a screen and never in a repository.

> Earlier revisions of this document sourced everything from `src/placeholders/**`.
> That directory is gone: the UI-only phase is over and the app runs against
> SQLite. The rule it encoded survives unchanged — a component still renders
> strings it was handed, and still formats nothing itself.
