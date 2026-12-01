# Agent and contributor conventions

## Commands to run before finishing any change

```bash
npm run lint
npm run test
npm run build
```

All three must pass with no warnings. If a change affects behavior, add or update tests in `src/tests/` and keep `src/store/` and `src/lib/` coverage at or above 80%.

## Code style

- TypeScript strict mode; never use `any`, `as any`, or unsafe non-null assertions on persisted data.
- Prettier owns formatting (100 columns, single quotes, LF). ESLint flat config owns correctness.
- Components are presentational. Business rules belong in `store/` actions or pure `lib/` functions.
- Read state through selectors. Never access the Zustand store imperatively inside render.
- Keep components near 150 lines; extract a child component when a file grows beyond that.
- Every exported function gets a JSDoc comment. Inline comments explain only non-obvious "why".
- Use semantic Tailwind tokens (`bg-surface`, `text-muted`, `border-border`) instead of raw colors.
- Do not use icons or color alone to convey priority, status, or validation errors.

## Where things live

| Need                                     | Location             |
| ---------------------------------------- | -------------------- |
| Routes, layout, global CSS, error/404 UI | `src/app/`           |
| Reusable controls and overlays           | `src/components/ui/` |
| Feature screens and domain components    | `src/features/`      |
| State and actions                        | `src/store/`         |
| Pure logic, storage, seed, migrations    | `src/lib/`           |
| Shared models                            | `src/types/`         |
| Tests and test setup                     | `src/tests/`         |
| Product docs and decisions               | `docs/`              |

## Commits and releases

Use Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`, `perf:`). One phase equals one version bump and annotated tag. Never commit generated output (`out/`, `.next/`, `coverage/`) or secrets.

## Data safety

Wrap every `localStorage` interaction in `try/catch`. Validate imported JSON through `migrate()` and zod schemas before replacing state. Never add network calls, authentication, or server-side rendering of user data.
