# Cradlewell Nurse: design system

Material Design 3, light theme, on the Cradlewell blue #378ADD, at Google-app finish. Everything lives in `components/ui.jsx` (tokens and parts) and `components/Icon.jsx` (icons). Screens never hard-code colours or font sizes.

## Colour roles (`M`)

| Role | Hex | Use |
|---|---|---|
| primary / onPrimary | #378ADD / #FFFFFF | Cradlewell blue: filled buttons, selected day, links, today ring |
| primaryContainer / on | #E3EFFB / #0E3A66 | Attendance card while open, profile and leave hero, avatar |
| secondaryContainer / on | #E6EDF5 / #22364B | Tonal buttons, active tab pill, selected option |
| tertiary / container / on | #00838F / #D9F2F4 / #004D55 | Leave, always teal (cards, chips, calendar) |
| success / container / on | #1B7F45 / #DAF4E3 / #0B5A2D | Present (solid green day in the calendar), completed, approved |
| warningContainer / on | #FFEFC8 / #5A3B00 | Pending |
| errorContainer / on | #FDE4E4 / #8C1414 | Absent, rejected, SOS, errors |
| surface | #F8FAFD | Page background |
| surfaceLowest | #FFFFFF | Cards, inputs, toasts |
| surfaceLow / surfaceHigh | #F3F6FA / #E7EDF4 | Inner panels / dividers, dialogs |
| surfaceContainer | #EDF2F8 | Container fills |
| onSurface / onSurfaceVariant | #1A2230 / #526070 | Text / secondary text and icons |
| outline / outlineVariant | #8593A3 / #D8E0EA | Input borders / quiet borders |

Light only: no dark fills, dark bars or dark gradients. Toasts are a white card with a coloured edge; dialog scrims are a soft blue tint.
Status colours never share a hue: present green, absent red, leave teal, pending amber, off grey.
`C` is the old name set mapped onto these roles; new code uses `M`.

## Type (`T`)

Roboto 400 / 500 / 700 (loaded under the old `jakarta*` names). Scale: headlineMedium 27, headlineSmall 23, titleLarge 21, titleMedium 16, titleSmall 14, bodyLarge 16, bodyMedium 14, labelLarge 14, labelMedium 12, all through `fs()` for screen size. Numbers use `T.number` (tabular figures). No uppercase or letter-spaced labels; no small label above a heading.

## Shape and depth

Cards 16, inner panels and inputs 12, status chips 8, buttons fully round, dialogs 28, SOS FAB 16. Cards sit at elevation 1 on the surface; tonal cards (`Card tone=`) have no shadow.

## Parts

- **Card** `tone` primary / success / warning / error / tertiary / secondary / neutral for hero cards.
- **Button** kinds: primary (filled), soft (tonal), outline, text, danger (outlined red), dangerFilled, light. 52 high, 40 with `small`. Ripple on Android.
- **IconButton** 48 × 48, plain / tonal / filled, always with a `label`.
- **Chip** status label, tone green / red / amber / violet (main blue) / blue (leave, teal) / grey, optional filled icon. Always words, colour only supports them.
- **IconTile**, **ListRow** (icon tile, title, supporting text, chevron, 64 high), **InfoLine** (icon + text), **EmptyState** (icon, title, text, optional action), **SectionTitle**.
- **ScreenHeader** (tab top bar with notifications), **BackHeader** (back arrow + title).
- **Dialog** `components/modals/modable.jsx`; toasts are Material snackbars (`app/_layout.jsx`).

## Navigation

Bottom navigation bar: floating glass bar (14 px from the sides, radius 26, see-through white 90% with a white rim and soft navy shadow; real blur on the web only). Home, Schedule, Attendance, Leave, Profile, each an icon and its name. Active tab: filled primary icon on a light-blue tile (primaryContainer, #C6DDF5 rim), bold label. Tab screens keep 140 px bottom padding so content clears the bar. No SOS button.

## Icons

Phosphor (`phosphor-react-native`, SVG, so Android high-contrast text cannot turn them black). Regular weight by default, `filled` for the active tab, status chips and hero states. Use the app's names (`home`, `schedule`, `attendance`, `leave`, `profile`, `sos`, `fingerprint`, `sick`, `personal`, `emergency`, …) from the map in `Icon.jsx`; an unknown name shows a question mark.

## Rules

Touch targets at least 48. Every screen state has a designed empty, loading and error view (EmptyState with Try again). Text contrast at least 4.5:1, which every on-role pair meets. Status is never shown by colour alone.
