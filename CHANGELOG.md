# Changelog

All notable changes are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow Semantic Versioning.

## [Unreleased]

Planned: task drawer, list/calendar views, reports, and settings.

## [0.4.0] - 2026-12-02

### Added

- Projects index with grid/list layouts, search, status filter, and create/edit/archive/delete dialogs.
- Kanban board with mouse, touch, and keyboard drag and drop, column reorder, WIP limits, and aria-live announcements.
- Board columns with quick task creation, drag handles, and destructive column delete confirmation.
- Task cards with priority glyph badges, due-date labels, label chips, and subtask/comment counts.
- Project detail route with Board/List/Calendar/Overview tabs and quick task creation dialog.
- Date, filtering, and metric helpers for due-date classification, task/project filtering, and completion tracking.
- Unit tests for date helpers, filters, metrics, destructive dialog behavior, and the project creation flow (37 tests, 97% overall coverage).

### Fixed

- Labelled fields now forward refs, so react-hook-form registers them; typed values were previously discarded and every form failed validation with "Required".
- Dialogs no longer steal focus from an autofocused control to the close button.
- `dynamicParams = false` removed from the project detail route; with `output: 'export'` it made every project page fail in `next dev` with a misleading "missing generateStaticParams" error.

## [0.3.0] - 2026-12-01

### Added

- Single Zustand store composed of project, column, task, label, settings, and system slices.
- Safe `localStorage` adapter with `try/catch` on every read and write.
- zod validation, schema versioning, and `migrate()` with seed-data fallback.
- Deterministic demo data: 3 projects, 12 columns, 11 labels, 35 tasks, subtasks, and comments.
- Selector hooks, hydration gating, and JSON import/reset actions.
- Data model and architecture documentation with Mermaid diagrams.
- Unit tests for storage, migration, ordering, and every store action group (96% overall coverage).

### Changed

- Theme state now comes from the persisted settings slice instead of a separate storage key.

## [0.2.0] - 2026-12-01

### Added

- Semantic light/dark token set, typography scale, and reduced-motion support.
- UI primitives: buttons, labelled fields, badges, progress, skeleton, empty state, tabs, modal, drawer, dropdown, toasts, and command palette.
- Responsive application shell with desktop rail, mobile bottom navigation, theme switching, help dialog, first-paint skeleton, error boundary, and 404 page.
- Separate `.next-dev` and `.next-build` caches so verification never disrupts a running dev server.
- Component inventory and design-system documentation.

## [0.1.0] - 2026-12-01

### Added

- Implementation plan with named palette, type scale, wireframes, and component inventory.
- Next.js 14 App Router scaffold with TypeScript strict mode, Tailwind CSS, ESLint, Prettier, Vitest, and Testing Library.
- Static export configuration and a dependency-free local preview server.
- Semantic light/dark design tokens and initial project README, decisions log, and versioning policy.

### Changed

- Framework chosen: Next.js static export instead of Vite + React Router, following the latest project direction. Routing stays entirely client-side and offline-friendly.
