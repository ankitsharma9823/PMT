# Architecture

Taskboard is a static Next.js App Router application. Every route is a client tree; no route handler, server action, or API request participates in application data. The build output in `out/` can be hosted on any static provider.

## Data flow

```mermaid
flowchart LR
  UI[Feature component] -->|selector| Store[Zustand store]
  UI -->|action call| Store
  UI -->|pure helpers| Lib[lib: filters, dates, order, csv]
  Store -->|domain slices| Slices[projects / columns / tasks / labels / settings]
  Slices -->|state update| Store
  Store -->|partialize| Persist[persist middleware]
  Persist -->|JSON| Storage[lib/storage.ts]
  Storage -->|try/catch| LocalStorage[(localStorage)]
  Storage -->|invalid or empty| Seed[lib/seed.ts]
  Seed -->|migrate()| Store
  URL[Query string filters] -->|useSearchParams| UI
  UI -->|router.replace| URL
```

## Layers

| Layer            | Folder               | Rule                                                                 |
| ---------------- | -------------------- | -------------------------------------------------------------------- |
| Routes and shell | `src/app/`           | Next.js layout, routes, providers, global CSS, error/404 UI.         |
| UI primitives    | `src/components/ui/` | Presentation and keyboard behavior; no domain rules.                 |
| Features         | `src/features/`      | Domain screens and components; call store actions or `lib` helpers.  |
| State            | `src/store/`         | One Zustand store built from domain slices; all mutations live here. |
| Pure logic       | `src/lib/`           | Storage, seed, migration, validation, filters, dates, ordering, CSV. |
| Models           | `src/types/`         | Shared TypeScript interfaces and unions.                             |
| Tests            | `src/tests/`         | Unit and component tests.                                            |

## Why slices in one store

A single `persist` instance guarantees one localStorage key and one snapshot. Slices keep action groups focused without creating multiple stores that could disagree. Components read through selectors in `src/store/hooks.ts`; array selectors use `useShallow` to avoid unstable references.

## Hydration and safety

The store begins with deterministic seed data. `persist` reads storage through `createSafeStorage()`, which never throws. `migrate()` normalizes old versions, and `merge()` validates the result through zod before combining it with actions. `hasHydrated` gates the first-paint skeleton so server-rendered markup never shows stale seed data to a returning user.

## Swapping storage for an API later

All persistence is isolated behind `lib/storage.ts`. The Zustand `persist` options currently pass `createSafeStorage()` to `createJSONStorage()`. To use an API, provide a different `StateStorage` implementation with async `getItem`/`setItem`/`removeItem` methods and keep the same `persist` configuration. Domain components would not change because they only call store actions. Validation via `parseState()` remains the boundary guard. This is intentionally not implemented: the brief forbids network calls.

## Rendering and performance

- App Router provides route-level code splitting automatically.
- Static export pre-renders demo project routes with `generateStaticParams()`.
- Heavy lists use `useMemo` and stable selectors; drag operations update only affected order fields.
- Dev and production use separate webpack caches (`.next-dev`, `.next-build`) so verification cannot corrupt a running dev server.
