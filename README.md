# Next.js 2026 Template

A production-ready Next.js 16 template with the strictest TypeScript 5.9 configuration,
Tailwind v4, TanStack Query v5, and security-hardened pnpm v10.

## Quick start

```bash
pnpm install
cp .env.example .env.local   # fill in your values
pnpm dev
```

## Commands

| Command | Description |
|---|---|
| `pnpm dev` | Start dev server (Turbopack) |
| `pnpm build` | Production build |
| `pnpm type-check` | TypeScript check (no emit) |
| `pnpm lint` | ESLint + Next.js lint |
| `pnpm format` | Prettier write |
| `pnpm test` | Vitest unit tests |
| `pnpm test:coverage` | Unit tests + coverage report |
| `pnpm test:e2e` | Playwright E2E tests |
| `pnpm audit` | Security audit against lockfile |

## Documentation

See [`docs/GUIDE.md`](./docs/GUIDE.md) for:
- Simple project patterns (pages, forms, data fetching, auth)
- Complex project recommendations (monorepo, feature folders, caching, i18n, CI/CD)
- Full file reference
