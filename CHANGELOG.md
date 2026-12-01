# Changelog

All notable changes are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow Semantic Versioning.

## [Unreleased]

Planned: persistence and seed data in phase 3, then feature work through phase 10.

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
