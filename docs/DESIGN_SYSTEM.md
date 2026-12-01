# Design system

Taskboard uses one accent (copper), one type family (Inter with a local fallback stack), and a 4px spacing scale. The full named palette lives in `docs/PLAN.md`; the executable tokens live in `src/app/globals.css` and are exposed to Tailwind through `tailwind.config.ts`.

## Tokens

| Semantic token | Light     | Dark      | Use                               |
| -------------- | --------- | --------- | --------------------------------- |
| `bg`           | `#F4F2ED` | `#14191C` | page canvas                       |
| `surface`      | `#FFFFFF` | `#1D2427` | cards, panels, inputs             |
| `surface-alt`  | `#EAE7DF` | `#252E32` | column wells, hover fills         |
| `text`         | `#20262B` | `#EDF0EE` | primary copy                      |
| `muted`        | `#5F6B70` | `#A6B1B3` | secondary copy                    |
| `border`       | `#D8D5CC` | `#374247` | hairlines                         |
| `accent`       | `#A4471F` | `#EAA070` | actions, active state, focus ring |
| `success`      | `#276749` | `#79C79C` | done, positive toasts             |
| `warning`      | `#8F5B0A` | `#E5B45F` | due soon                          |
| `danger`       | `#A52828` | `#F08C8C` | overdue, destructive              |
| `info`         | `#265D81` | `#8FC2E4` | neutral information               |

`accent-soft`, `on-accent`, and `border-strong` are derived tokens for selected rows and high-contrast focus boundaries. All token pairings meet AA for body text in both themes.

## Typography

`Inter Variable`, then `Inter`, then the system UI stack. Body copy is 13–14px, labels are 11px uppercase with `0.12em` tracking, and headings are 20/24/32px. Numerals are tabular so board counts and chart values align.

## Spacing and shape

Spacing steps: 4, 8, 12, 16, 24, 32, 48, 64px. Radii: 4px controls, 8px cards, 12px panels, full-radius chips. Cards use borders instead of shadows; overlays use `shadow-overlay`.

## Motion

Drawer entrance is `slide-in` (180ms), toasts use `toast-in` (160ms), and drag feedback uses transforms only. The global reduced-motion rule collapses all animation and transition durations to near zero.

## Accessibility rules

- Every interactive control has an accessible name and a 2px accent focus ring.
- Priority uses a glyph plus text (`low ◆`, `medium ◆◆`, `high ▲`, `urgent !!`).
- Status uses a square glyph plus a word (`To do`, `In progress`, `Review`, `Done`).
- Dialogs and drawers trap focus, close on Escape, and restore focus to the trigger.
- Toasts are announced through `role="status"`/`aria-live="polite"`.
