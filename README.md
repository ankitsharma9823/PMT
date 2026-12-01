# Taskboard

Taskboard is a calm, offline-first project management board for a single user. It combines a kanban board, list, calendar, dashboards, and reports in one fast static site. There is no backend, no login, and no network request for application data — projects, tasks, comments, preferences, and filters live in your browser's `localStorage`.

Repository: <https://github.com/ankitsharma9823/PMT.git>

## Features

- Multiple projects with active/archived states, colors, due dates, and progress.
- Kanban board with four default columns, WIP limits, and drag and drop by mouse, touch, or keyboard.
- Rich task drawer with markdown-style descriptions, priorities, assignees, labels, subtasks, and comments.
- Sortable/filterable list view with inline edits, bulk actions, and URL-persisted filters.
- Month calendar with drag-to-reschedule.
- Dashboard summary and charts (status, priority, weekly completions, workload), plus CSV export.
- Command palette (`Ctrl`/`Cmd` + `K`), keyboard shortcuts, and a help dialog.
- Light, dark, and system themes; comfortable/compact density; JSON backup and restore.
- Responsive layout with mobile snap-scrolling board and full-screen task sheet.

## Stack

| Area          | Choice                                                          |
| ------------- | --------------------------------------------------------------- |
| Framework     | Next.js 14 App Router, static export (`output: 'export'`)       |
| Language      | React 18 + TypeScript (strict, `noUncheckedIndexedAccess`)      |
| Styling       | Tailwind CSS with semantic CSS-variable tokens                  |
| State         | Zustand + `persist` middleware (single store, sliced by domain) |
| Drag and drop | `@dnd-kit` core, sortable, utilities                            |
| Forms         | `react-hook-form` + `zod`                                       |
| Data display  | Recharts, date-fns, lucide-react                                |
| Tests         | Vitest + React Testing Library + jest-dom                       |
| Quality       | ESLint 9 (flat config), Prettier 3                              |

## Quick start

```bash
git clone https://github.com/ankitsharma9823/PMT.git
cd PMT
npm install
npm run dev
```

Open <http://localhost:3000>. The app seeds three demo projects on first run. No environment variables are required. Development and production builds use separate `.next-dev` and `.next-build` caches, so running builds while the dev server is open is safe.

## Scripts

| Script                  | What it does                                                   |
| ----------------------- | -------------------------------------------------------------- |
| `npm run dev`           | Starts Next.js in development mode.                            |
| `npm run build`         | Type-checks and creates the static site in `out/`.             |
| `npm run preview`       | Serves the exported `out/` folder locally (zero dependencies). |
| `npm run lint`          | Runs ESLint and checks Prettier formatting.                    |
| `npm run lint:fix`      | Applies ESLint and Prettier fixes.                             |
| `npm run test`          | Runs all Vitest tests once.                                    |
| `npm run test:watch`    | Runs Vitest in watch mode.                                     |
| `npm run test:coverage` | Runs tests with V8 coverage thresholds.                        |

## Folder structure

```text
src/
  app/            Next.js routes, root layout, global styles, error/404 pages
  components/ui/  Reusable primitives (Button, Modal, Drawer, Toast, etc.)
  features/       Feature-specific components grouped by domain
  lib/            Pure utilities: storage, seed, migrate, filters, dates, csv
  store/          Zustand store and domain slices
  types/          Shared TypeScript models
  tests/          Test setup and component tests
docs/             Plan, architecture, data model, features, routes, decisions
scripts/          Dependency-free static preview server
```

## How data is stored

The entire application state is a single Zustand store persisted by the `persist` middleware under the key `taskboard-storage-v1`. Every `localStorage` read and write is wrapped in `try/catch`; empty, corrupted, or unavailable storage falls back to deterministic demo data. A `schemaVersion` and `migrate()` function protect saved data from future shape changes. Settings → **Export JSON** produces a portable backup; **Import JSON** validates it before replacing state.

Filters are stored in URL query strings, so a filtered list or calendar can be bookmarked and shared within the same browser.

## Deployment

The build output is a pure static site in `out/`.

| Platform     | Steps                                                                                                                                                                         |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vercel       | Import the repository. Framework preset: Next.js. Build command `npm run build`, output `out`. No server functions are used.                                                  |
| Netlify      | Build command `npm run build`, publish directory `out`. Add a `/* /index.html 200` redirect only if you need SPA-style fallback; Next.js export generates each route instead. |
| GitHub Pages | Set `NEXT_PUBLIC_BASE_PATH=/PMT` (or your repo path), run `npm run build`, publish `out/`. The export uses trailing slashes and relative-safe asset paths.                    |

Static hosting means the app works offline after assets are cached; the browser continues to read and write local data while offline.

## Versioning

Phases are released as `0.x` versions with annotated Git tags and Conventional Commits. `1.0.0` marks the completed definition of done. See [CHANGELOG.md](./CHANGELOG.md).

## License

[MIT](./LICENSE) © 2026 Ankit Sharma.
