# Components

Components are grouped into reusable UI primitives and domain components. UI primitives own presentation and keyboard behavior only. Domain components call store actions or pure `lib` helpers; they never implement business rules inline.

## UI primitives (`src/components/ui/`)

| Component                                 | Responsibility                                               |
| ----------------------------------------- | ------------------------------------------------------------ |
| `Button`                                  | Primary, secondary, ghost, danger, and icon button variants. |
| `Input`, `Textarea`, `Select`, `Checkbox` | Labelled form controls with hint/error wiring.               |
| `Badge`                                   | Text-first chips with semantic tones.                        |
| `ProgressBar`                             | Accessible percentage indicator with a visible number.       |
| `Skeleton`                                | Loading placeholder with `role="status"`.                    |
| `EmptyState`                              | Title, explanation, and one next action.                     |
| `Modal`                                   | Portal dialog with focus trap, Escape, and focus restore.    |
| `Drawer`                                  | Right sheet; full-screen on mobile.                          |
| `Dropdown`                                | Keyboard-accessible action menu with outside-click close.    |
| `Tabs`                                    | Tablist with arrow-key navigation.                           |
| `ToastProvider`, `useToast`               | Transient notifications with optional undo action.           |
| `CommandPalette`                          | Filterable keyboard-first jump overlay.                      |

## App shell (`src/app/`)

| Component                    | Responsibility                                                          |
| ---------------------------- | ----------------------------------------------------------------------- |
| `Providers`                  | Theme and toast contexts.                                               |
| `ThemeProvider`, `useTheme`  | Light/dark/system theme state and media-query tracking.                 |
| `AppShell`                   | Sidebar, topbar, mobile navigation, first-paint skeleton, palette host. |
| `Sidebar`, `MobileNav`       | Primary navigation with `aria-current`.                                 |
| `Topbar`                     | Command trigger, theme cycle, shortcuts help.                           |
| `AppSkeleton`                | First-render loading state.                                             |
| `error.tsx`, `not-found.tsx` | Route error boundary and 404 page.                                      |

## Domain components (`src/features/`)

Domain components are added with their phases:

- Phase 4: `ProjectCard`, `ProjectForm`, `ProjectFilters`, `BoardColumn`, `TaskCard`, `QuickAddTask`.
- Phase 5: `TaskDrawer`, `TaskForm`, `SubtaskList`, `CommentList`, confirm dialogs.
- Phase 6: `TasksTable`, `FiltersBar`, `MonthCalendar`, `CalendarTaskChip`.
- Phase 7: `SummaryCard`, `ReportChart`, `CsvExportButton`.
- Phase 8: `SettingsPanel`, `ShortcutsHelp`, `CommandPaletteHost`.

## Size rule

Components target ~150 lines. When a component grows beyond that, extract a child that owns a single visual region; keep state transitions in hooks or store actions.
