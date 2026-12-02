# Decisions

This log records non-obvious technical choices and deviations from the original brief.

## Framework: Next.js static export (phase 1)

The original brief specified Vite + React Router. The project owner subsequently requested Next.js. We use Next.js 14 App Router with `output: 'export'`, which keeps the deployment artifact a static site with no backend or API calls. File-system routing replaces React Router v6; route-level code splitting is provided by the App Router. Client components own all interactive behavior.

## React 18 retained

Next.js 14 supports React 18, so the requested React 18 runtime, strict TypeScript, and all React ecosystem libraries remain valid.

## Styling: Tailwind v3 with CSS variables

Tailwind v3 is used for its mature `rgb(var(--token) / <alpha-value>)` color API. Tokens are defined once in `globals.css` for light and dark themes and referenced by name in `tailwind.config.ts`. This avoids hard-coded hex values in components.

## Testing transform dependency

`@vitejs/plugin-react` remains a dev dependency solely so Vitest can transform TSX with the React automatic runtime. It is not part of the application bundle.

## Versioning and release cadence

Each phase increments the patch or minor version, updates `CHANGELOG.md`, receives a Conventional Commit and annotated tag, and is pushed to `main`. Version `1.0.0` is reserved for the completed definition of done. Tags are pushed alongside commits so the repository history shows traceable releases.

## Separate Next.js caches

`next dev` writes to `.next-dev` and `next build` writes to `.next-build`. Build verification previously removed the shared `.next` directory while a development server was running, corrupting its webpack cache. Separate directories make lint/test/build verification safe to run at any time. Both are ignored by Git and Prettier.

## Static export deep links

Demo project and task routes are pre-rendered through `generateStaticParams()`. Routes for locally created records cannot be known at build time; a static-host fallback strategy is added during the responsive polish phase so refreshed deep links still resolve to the app shell.

## `dynamicParams` is not set to `false` (phase 4)

`export const dynamicParams = false` is omitted from `projects/[id]/page.tsx`, even though it would 404 unknown ids. With `output: 'export'`, Next.js 14.2 computes `fallback = !segments.some(s => s.config.dynamicParams === false)` in `buildAppStaticPaths`, then the dev server maps that to `fallbackMode` and throws `Page "..." is missing exported function "generateStaticParams()"` whenever `fallbackMode !== 'static'`. Setting `dynamicParams: false` therefore makes every project detail page fail in `next dev` with a misleading error, while `next build` still succeeds. Unknown ids are handled by the static host's 404 instead; in dev they report a missing-param error, which is acceptable because the route list is fixed at build time.

## No server-side data access

Static export forbids server routes. All reads and writes go through `lib/storage.ts` and Zustand `persist`; export/import is generated in the browser with `Blob` and `URL.createObjectURL`.

## Labels and assignees

Assignees are free-text names and labels are project-scoped color chips. No account system, avatar service, or remote user directory is introduced.

## Markdown scope

Task descriptions support a deliberately small markdown subset (bold, italic, inline code, lists, and links) rendered by a local pure helper. A full markdown parser is avoided to keep the dependency list small and the output predictable.

## Date handling

`date-fns` is used for formatting and calendar math. Dates are stored as ISO date strings (`yyyy-MM-dd`) without time zones; this avoids server/client hydration differences in a static, local-first app.
