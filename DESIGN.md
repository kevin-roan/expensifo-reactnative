# Expensifo — Design System

Monochrome, typographic, quiet. Black, white and grey only; hierarchy comes from
weight, scale, elevation and spacing — never from hue.

## 1. Principles

1. **Monochrome only.** No brand colour, no semantic red/green. Money direction is
   signalled by an arrow glyph plus a `+`/`−` sign, not by colour.
2. **Platform-honest depth.** iOS gets real translucency (`expo-blur`) and soft
   shadows. Android gets flat, opaque surfaces and Material elevation — stable and
   cheap to scroll.
3. **Gradients are structural, not decorative.** Monochrome gradients define hero
   panels and card sheens; they never sit behind body text at low contrast.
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

Gradient presets: `hero`, `card`, `fade`, `sheen` — via `<GradientView preset="…" />`.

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

## 4. Radius

`xs 6 · sm 10 · md 14 · lg 18 · xl 24 · xxl 32 · pill 999`.
Cards `lg`, tiles/inputs `md`, sheets `xxl`, buttons/chips `pill`.

## 5. Typography — Poppins

Loaded once in the root layout. Access only through `<AppText variant="…" />`.

| Variant | Size / line | Weight |
| --- | --- | --- |
| `amountHero` | 40 / 48 | Bold |
| `display` | 34 / 42 | Bold |
| `h1` | 28 / 36 | SemiBold |
| `h2` | 22 / 30 | SemiBold |
| `h3` | 18 / 26 | SemiBold |
| `title` | 16 / 24 | SemiBold |
| `body` / `bodyMedium` / `bodyStrong` | 15 / 22 | Regular / Medium / SemiBold |
| `label` / `labelStrong` | 13 / 18 | Medium / SemiBold |
| `caption` | 12 / 16 | Regular |
| `overline` | 11 / 14, tracked, uppercase | Medium |
| `amount` / `amountSmall` | 16 / 13 | SemiBold / Medium |
| `button` | 15 / 20 | SemiBold |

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
`Divider` · `EmptyState` · `GradientView` · `IconButton` · `IconTile` · `ListRow` ·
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

- **Hero header.** Full-bleed `GradientView` (`hero`, vertical) holding the balance,
  overlapping the content sheet below by one `xxl`.
- **Content sheet.** Rounded-`xxl` `background` panel that scrolls over the hero.
- **List group.** `SettingGroup` card with `Divider` between `ListRow`s.
- **Grid.** 4-column icon grid for categories, `itemGap` between cells.
- **Tab bar.** 5 slots, centre slot is the floating add FAB.

## 11. Data & content

All copy, amounts, dates and datasets come from `src/placeholders/**`. Types live in
`src/models`. Amounts are pre-formatted strings — the UI never computes or formats
numbers.
