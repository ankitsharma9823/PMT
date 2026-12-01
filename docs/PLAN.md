# Taskboard Plan

Version: 1.0 · Status: agreed before implementation · Last reviewed: 2026-12-01

## Product shape

Taskboard is an offline-first, single-user project board built with Next.js App Router and `output: 'export'`. It behaves like a calm workbench rather than a bright consumer app: ink-toned surfaces, hairline borders, one copper accent, tabular figures, and small uppercase section labels. No account, network, or server is involved. Data lives in one persisted Zustand store.

## Palette (named hex values)

### Light theme

| Token          | Hex       | Role                                                   |
| -------------- | --------- | ------------------------------------------------------ |
| `bg`           | `#F4F2ED` | warm paper canvas                                      |
| `surface`      | `#FFFFFF` | raised cards and panels                                |
| `surfaceAlt`   | `#EAE7DF` | column wells, subtle inset areas                       |
| `text`         | `#20262B` | primary copy (14.5:1 on surface)                       |
| `muted`        | `#5F6B70` | secondary copy (5.2:1 on surface)                      |
| `border`       | `#D8D5CC` | hairline structure                                     |
| `borderStrong` | `#B9B4A7` | focus-adjacent structure                               |
| `accent`       | `#A4471F` | copper action, focus ring, active tab (5.6:1 on white) |
| `accentSoft`   | `#F6E7DE` | selected row / chip background                         |
| `onAccent`     | `#FFFFFF` | text on accent buttons                                 |
| `success`      | `#276749` | done state (5.4:1 on white)                            |
| `warning`      | `#8F5B0A` | due-soon state (5.6:1 on white)                        |
| `danger`       | `#A52828` | overdue / destructive (6.1:1 on white)                 |
| `info`         | `#265D81` | informational badges (6.3:1 on white)                  |

### Dark theme

| Token          | Hex       | Role                                   |
| -------------- | --------- | -------------------------------------- |
| `bg`           | `#14191C` | deep ink canvas                        |
| `surface`      | `#1D2427` | raised cards and panels                |
| `surfaceAlt`   | `#252E32` | column wells, inset areas              |
| `text`         | `#EDF0EE` | primary copy (14:1 on surface)         |
| `muted`        | `#A6B1B3` | secondary copy (7:1 on surface)        |
| `border`       | `#374247` | hairline structure                     |
| `borderStrong` | `#526067` | focus-adjacent structure               |
| `accent`       | `#EAA070` | copper action on dark (8:1 on surface) |
| `accentSoft`   | `#3A2A21` | selected row background                |
| `onAccent`     | `#1A100B` | text on accent buttons                 |
| `success`      | `#79C79C` | done state                             |
| `warning`      | `#E5B45F` | due-soon state                         |
| `danger`       | `#F08C8C` | overdue / destructive                  |
| `info`         | `#8FC2E4` | informational badges                   |

Priority colors are semantic tokens layered with a shape/text glyph so status is never color-only: low `◆` + muted, medium `◆◆` + info, high `▲` + warning, urgent `!!` + danger. Status uses a filled/empty square plus a text label.

## Typeface

One family: **Inter** (variable if available locally) with the fallback stack
`"Inter Variable", Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`.
No webfont is fetched, so the app remains fully offline. numerals use `font-variant-numeric: tabular-nums`; section labels use 11px/700/0.12em uppercase tracking. Scale: 12, 13, 14, 16, 20, 24, 32px.

## Spacing and shape

4px base scale (4, 8, 12, 16, 24, 32, 48, 64). Radius: 4px controls, 8px cards, 12px panels, 999px chips. Borders are 1px. Elevation is limited to drawer/toast/dialog shadows; cards use borders instead of shadows. Motion is 120–180ms ease-out and disabled under `prefers-reduced-motion`.

## ASCII wireframes

### Dashboard (`/`)

```
┌──────────────────────────────────────────────────────────────┐
│ TASKBOARD   Overview   Projects   Reports        ⌘K   ◐  ⚙ │
├──────────────────────────────────────────────────────────────┤
│ GOOD MORNING, ALEX                              [+ New task] │
│ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐                 │
│ │OPEN  24│ │WEEK   9│ │LATE   3│ │DONE  18│                 │
│ └────────┘ └────────┘ └────────┘ └────────┘                 │
│ UPCOMING DEADLINES          │ PROJECT PROGRESS             │
│ ───────────────────────────  │ ──────────────────────────── │
│ ▲ Fix billing retry  Today   │ Atlas API       ███████░░ 72%│
│ ◆ Rewrite onboarding  Fri    │ Marketing site  ███░░░░░░ 31%│
└──────────────────────────────────────────────────────────────┘
```

### Projects grid (`/projects`)

```
┌──────────────────────────────────────────────────────────────┐
│ PROJECTS            [search] [All ▾] [Grid|List] [+ Project] │
├──────────────────────────────────────────────────────────────┤
│ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ │
│ │● Atlas API      │ │● Marketing site │ │○ Q4 Research    │ │
│ │ 18 tasks · 72%  │ │ 12 tasks · 31%  │ │  9 tasks · 10%  │ │
│ │ ███████░░░ 72%  │ │ ███░░░░░░░ 31%  │ │ █░░░░░░░░░ 10%  │ │
│ │ due Nov 30      │ │ due Dec 20      │ │ archived        │ │
│ └─────────────────┘ └─────────────────┘ └─────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

### Project board (`/projects/:id`)

```
┌──────────────────────────────────────────────────────────────┐
│ ← Atlas API  [Board][List][Calendar][Overview]   [+ Task] ⋯ │
├──────────────┬──────────────┬──────────────┬─────────────────┤
│ TO DO     8  │ IN PROGRESS 5│ REVIEW    3  │ DONE        12  │
│ ┌──────────┐ │ ┌──────────┐ │ ┌──────────┐ │ ┌────────────┐ │
│ │!! Retry  │ │ │▲ Tokens  │ │ │◆ Docs    │ │ │■ Ship v1   │ │
│ │API     !  │ │ │API       │ │ │API       │ │ │API      ✓  │ │
│ │▣ 2/5  Nov3│ │ │▣ 1/3  Dec5│ │ │▣ 3/3     │ │ │▣ 4/4       │ │
│ └──────────┘ │ └──────────┘ │ └──────────┘ │ └────────────┘ │
│ [+ Add task] │ [+ Add task] │ [+ Add task] │ [+ Add task]    │
└──────────────┴──────────────┴──────────────┴─────────────────┘
```

Mobile: columns become 82vw snap panes with a horizontal scroll rail; the drawer becomes a full-screen sheet.

### Task drawer (`/projects/:id/tasks/:taskId`)

```
┌───────────────────────────────────────┐
│ TASK  ATLAS API          [duplicate][x]│
│ Title ______________________________  │
│ [High ▲] [In progress] [Nov 30]       │
│ DESCRIPTION                           │
│ **Context** ...                       │
│ CHECKLIST  2/5  ████░░░░░░            │
│ ☑ Write contract  ☐ Add retries       │
│ COMMENTS (3)                          │
│ Alex · yesterday  "..."               │
│ [ Write a comment .................. ]│
└───────────────────────────────────────┘
```

## Component list

- **Layout**: `AppShell`, `Sidebar`, `Topbar`, `TabBar`, `ErrorBoundary`, `NotFoundPage`, `LoadingSkeleton`, `EmptyState`.
- **UI primitives**: `Button`, `Input`, `Textarea`, `Select`, `Checkbox`, `Badge`, `Modal`, `Drawer`, `Dropdown`, `Tabs`, `Toast`/`ToastViewport`, `CommandPalette`, `ProgressBar`, `ConfirmDialog`.
- **Domains**: `ProjectCard`, `ProjectForm`, `ProjectFilters`, `BoardColumn`, `TaskCard`, `QuickAddTask`, `TaskForm`, `TaskDrawer`, `SubtaskList`, `CommentList`, `TasksTable`, `FiltersBar`, `MonthCalendar`, `CalendarTaskChip`, `SummaryCard`, `ReportChart`, `SettingsPanel`, `ShortcutsHelp`.
- **Behavioral utilities**: `useDragAnnouncer`, `useUrlFilters`, `useHotkeys`, `useFocusTrap`.

## Decisions to avoid a generic template

1. Warm paper/ink palette instead of default blue/gray SaaS.
2. Section labels are editorial micro-type with tracking; navigation is left ink rail on desktop, bottom-safe compact bar on mobile.
3. Cards are bordered, not floating shadows; only dialogs/drawers/toasts elevate.
4. Priority carries glyphs (`◆`, `▲`, `!!`) and text; status carries glyph + word.
5. Project colors are user-selectable swatches from the same curated palette rather than arbitrary hex input.
6. Dates show relative short labels (`Today`, `Tomorrow`, `Nov 30`) with absolute values in `title` attributes.

## Review outcome

The wireframes cover every requested route, the empty/deadline/progress states are explicit, and the palette tokens map 1:1 to the planned CSS variables. No component duplicates business logic: domain components will call store actions or pure `lib` functions. This plan is the source of truth for visual work in later phases.
