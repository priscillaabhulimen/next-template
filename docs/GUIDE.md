# Next.js 2026 Template — Usage Guide

## Stack at a glance

| Layer | Choice | Version |
|---|---|---|
| Framework | Next.js (App Router) | 16.1 |
| Language | TypeScript (strictest config) | 5.9 |
| Styling | Tailwind CSS (CSS-native) | v4 |
| Components | shadcn | v4 |
| Data fetching | TanStack Query | v5 |
| UI state | Zustand | v5 |
| Forms | react-hook-form + Zod | v7 / v3 |
| Auth | httpOnly cookie + Server Actions | — |
| Package manager | pnpm (security-hardened) | v10 |
| Testing | Vitest + Playwright | v3 / v1.50 |

---

## Quick start

```bash
# 1. Clone and install
pnpm install

# 2. Copy env file and fill in your values
cp .env.example .env.local

# 3. Start the dev server (Turbopack by default)
pnpm dev

# 4. Add shadcn components as needed
pnpm dlx shadcn add dialog
pnpm dlx shadcn add toast
```

---

## Simple project guide

### Adding a new page

Every file in `src/app/` that exports a default function is a page.
Pages are **React Server Components by default** — no `"use client"` needed.

```
src/app/
  about/
    page.tsx      ← /about
  blog/
    page.tsx      ← /blog
    [slug]/
      page.tsx    ← /blog/my-post
```

**`src/app/about/page.tsx`**
```tsx
// No "use client" — this runs only on the server.
// You can fetch data directly in the component body.

export default async function AboutPage() {
  return <h1>About</h1>;
}
```

---

### Fetching data (server-side, simple)

Fetch directly in an RSC. Use `"use cache"` to opt the result into
Partial Pre-Rendering (PPR):

```tsx
"use cache";

import { apiGet } from "@/lib/api/client";

interface Post { id: string; title: string; }

export default async function BlogPage() {
  const result = await apiGet<Post[]>("/posts");
  if (!result.ok) return <p>Failed to load posts.</p>;

  return (
    <ul>
      {result.data.map(post => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  );
}
```

---

### Fetching data (client-side, with TanStack Query)

When a component needs to refetch, poll, or mutate data on the client,
use `useQuery`. Always prefetch on the server first for instant display:

**Server component (prefetch):**
```tsx
// app/posts/page.tsx
import { HydrationBoundary, QueryClient, dehydrate } from "@tanstack/react-query";
import { PostList } from "@/components/post-list";
import { apiGet } from "@/lib/api/client";

export default async function PostsPage() {
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["posts"],
    queryFn: async () => {
      const r = await apiGet<Post[]>("/posts");
      if (!r.ok) throw new Error(r.error);
      return r.data;
    },
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PostList />
    </HydrationBoundary>
  );
}
```

**Client component (consume):**
```tsx
"use client";
// components/post-list.tsx
import { useQuery } from "@tanstack/react-query";

export function PostList() {
  const { data, isError } = useQuery({
    queryKey: ["posts"],          // ← same key as prefetch
    queryFn: () => apiGet("/posts").then(r => {
      if (!r.ok) throw new Error(r.error);
      return r.data;
    }),
  });

  // data is already populated from the server — no loading spinner
  return <ul>{data?.map(p => <li key={p.id}>{p.title}</li>)}</ul>;
}
```

---

### Adding a form

1. Define a Zod schema in `src/lib/validations/`
2. Create a Server Action in `src/lib/*/actions.ts`
3. Build a Client Component form with react-hook-form

```tsx
// src/lib/validations/post.ts
import { z } from "zod";

export const createPostSchema = z.object({
  title: z.string().min(3).max(100),
  body: z.string().min(10),
});
export type CreatePostInput = z.infer<typeof createPostSchema>;
```

```tsx
// src/lib/posts/actions.ts
"use server";
import { apiPost } from "@/lib/api/client";
import { createPostSchema, type ActionResult } from "...";

export async function createPostAction(fd: FormData): Promise<ActionResult> {
  const parsed = createPostSchema.safeParse({
    title: fd.get("title"),
    body: fd.get("body"),
  });
  if (!parsed.success) return { success: false, error: "Validation failed",
    fieldErrors: parsed.error.flatten().fieldErrors };

  const result = await apiPost("/posts", parsed.data);
  if (!result.ok) return { success: false, error: result.error };
  return { success: true };
}
```

---

### Adding a shadcn component

```bash
pnpm dlx shadcn add dialog
pnpm dlx shadcn add dropdown-menu
pnpm dlx shadcn add toast
```

Components land in `src/components/ui/` and are yours to edit.

---

### Protecting a route

1. Add the path prefix to `PROTECTED_PREFIXES` in `src/proxy.ts`.
2. Add the server-side guard in the layout (belt-and-suspenders):

```tsx
// src/app/(your-section)/layout.tsx
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/actions";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <>{children}</>;
}
```

---

### State management decision tree

```
Is the data from an API or async source?
  └─ YES → TanStack Query (useQuery / useMutation)

Is it form state?
  └─ YES → react-hook-form

Is it UI-only state (open/closed, selected tab)?
  └─ YES → Zustand (src/stores/)

Is it state that should live in the URL (filters, pagination)?
  └─ YES → nuqs (useQueryState)

Is it local to one component with no sharing needed?
  └─ YES → useState / useReducer
```

---

## Complex project recommendations (2026)

### Monorepo structure

For apps with a separate backend, shared packages, or multiple frontends,
use a pnpm workspace monorepo:

```
my-platform/
  apps/
    web/          ← This Next.js template
    admin/        ← Another Next.js app
    mobile/       ← React Native (Expo)
  packages/
    ui/           ← Shared shadcn components
    types/        ← Shared TypeScript types
    validators/   ← Shared Zod schemas (reused by backend too)
    config/       ← Shared tsconfig, eslint, prettier
```

Update `pnpm-workspace.yaml`:
```yaml
packages:
  - "apps/*"
  - "packages/*"
```

Use `pnpm --filter @myapp/web dev` to run individual apps.

**Recommended tools:**
- **Turborepo** — task orchestration, incremental builds, remote caching
- **Changesets** — versioning and changelogs for shared packages

---

### Feature-based folder structure

For large apps, organise by feature rather than by file type:

```
src/
  features/
    posts/
      components/     ← PostCard, PostEditor, PostList
      hooks/          ← usePost, useCreatePost
      actions.ts      ← Server Actions
      queries.ts      ← TanStack Query query/mutation definitions
      validations.ts  ← Zod schemas for this feature
      types.ts        ← Feature-specific TypeScript types
    users/
      ...
  app/                ← Route files only — thin shells that import from features/
  components/         ← Truly shared, feature-agnostic components
  lib/                ← Infrastructure: api client, env, auth
```

The `app/` directory stays thin — pages just compose feature components:

```tsx
// app/posts/page.tsx — just orchestration
import { PostList } from "@/features/posts/components/post-list";
import { prefetchPosts } from "@/features/posts/queries";

export default async function PostsPage() {
  const queryClient = new QueryClient();
  await prefetchPosts(queryClient);
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PostList />
    </HydrationBoundary>
  );
}
```

---

### Caching strategy (Next.js 16)

Next.js 16 makes caching **explicit and opt-in** via `"use cache"`.
Use this mental model:

```
"use cache"  ← PPR static shell: HTML pre-rendered at build/revalidate time
<Suspense>   ← Dynamic island: rendered at request time, streams in
```

**Cache profiles** control revalidation:

```tsx
"use cache";
import { unstable_cacheLife as cacheLife } from "next/cache";

export default async function ProductPage({ params }) {
  // Built-in profiles: "static", "default", "minutes", "hours", "days", "weeks", "max"
  cacheLife("hours");   // revalidate every hour

  const product = await fetchProduct(params.id);
  return <ProductDetail product={product} />;
}
```

**On-demand revalidation** from a Server Action:

```tsx
"use server";
import { revalidateTag, updateTag } from "next/cache";

export async function publishPostAction(postId: string) {
  await apiPatch(`/posts/${postId}`, { published: true });
  revalidateTag("posts");           // invalidate all "posts" cache entries
  updateTag(`post-${postId}`);      // update a specific entry
}
```

Tag your fetches:
```tsx
const data = await fetch("/api/posts", { next: { tags: ["posts"] } });
```

---

### Error monitoring

Replace the `console.error` calls in `error.tsx` and `ErrorBoundary` with
a real error reporting service:

**Sentry (recommended):**
```bash
pnpm add @sentry/nextjs
pnpm dlx @sentry/wizard@latest -i nextjs
```

```tsx
// In error.tsx
import * as Sentry from "@sentry/nextjs";

useEffect(() => {
  Sentry.captureException(error);
}, [error]);
```

---

### Observability

For production apps add structured logging and tracing:

- **Logs**: Pino (`pino` + `pino-http`) — JSON structured logs, Vercel streams them to your log sink
- **Traces**: OpenTelemetry (`@vercel/otel`) — add to `instrumentation.ts` in the root
- **Metrics**: Vercel Analytics + Speed Insights (`@vercel/analytics`, `@vercel/speed-insights`)

```tsx
// src/app/layout.tsx — add these to the root layout
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

// Inside the body:
<Analytics />
<SpeedInsights />
```

---

### Internationalisation (i18n)

For multi-language apps use **next-intl** — the 2026 standard for App Router i18n:

```bash
pnpm add next-intl
```

Structure:
```
src/
  i18n/
    request.ts         ← per-request locale config
  messages/
    en.json
    fr.json
  app/
    [locale]/          ← locale segment wraps all routes
      layout.tsx
      page.tsx
```

---

### Database (when adding one)

If you need to add a database later, **Drizzle ORM** is the 2026 recommendation:

```bash
pnpm add drizzle-orm @neondatabase/serverless
pnpm add -D drizzle-kit
```

Reasons to prefer Drizzle over Prisma in 2026:
- **Lightweight** — no Rust binary, no engine process, no `allowBuilds` entry needed
- **SQL-first** — schema is TypeScript, migrations are plain SQL you can review
- **Edge-compatible** — works in Vercel Edge Functions and Cloudflare Workers
- **Faster cold starts** — critical for serverless

---

### Authentication (when replacing cookie-based auth)

If you need a full auth solution rather than a backend-issued token:

| Option | When to use |
|---|---|
| **Auth.js v5** | Self-hosted, full control, OAuth + credentials |
| **Clerk** | Fastest setup, managed, great DX, prebuilt UI |
| **Supabase Auth** | Already using Supabase for DB/storage |
| **WorkOS** | B2B SaaS needing SSO/SAML/SCIM |

For Auth.js v5 (formerly NextAuth), the adapter pattern works seamlessly with
the existing cookie + proxy.ts setup in this template.

---

### CI/CD pipeline

Recommended GitHub Actions workflow order:

```yaml
jobs:
  quality:
    steps:
      - pnpm install --frozen-lockfile   # Lockfile integrity
      - pnpm audit --audit-level=moderate
      - pnpm format:check
      - pnpm lint
      - pnpm type-check
      - pnpm test --coverage

  e2e:
    needs: quality
    steps:
      - pnpm exec playwright install --with-deps
      - pnpm test:e2e

  build:
    needs: quality
    steps:
      - pnpm build
```

Key points:
- `--frozen-lockfile` ensures the lockfile is never auto-updated in CI
- `pnpm audit` catches CVEs against the lockfile before build
- Type-check runs separately from lint — catches cross-file errors lint misses
- E2E runs against the built app, not `pnpm dev`

---

### Performance checklist

Before shipping to production:

- [ ] Enable `reactCompiler: true` in `next.config.ts` (remove useMemo/useCallback audit first)
- [ ] Enable `turbopackFileSystemCacheForDev: true` for team DX
- [ ] Add `cacheLife()` profiles to data-heavy pages
- [ ] Add `<Suspense>` boundaries around dynamic islands
- [ ] Set explicit `revalidate` or `cacheLife` — never rely on defaults
- [ ] Run `pnpm build && pnpm start` locally before deploying
- [ ] Check bundle size: `ANALYZE=true pnpm build` (add `@next/bundle-analyzer`)
- [ ] Add `loading.tsx` files alongside `page.tsx` for perceived performance
- [ ] Verify all images use `next/image` with explicit `width`/`height`

---

## File reference

```
.
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   └── login/page.tsx          ← Login page (RSC shell)
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx              ← Dashboard layout + auth guard
│   │   │   └── page.tsx                ← Dashboard page (RSC + prefetch)
│   │   ├── api/health/route.ts         ← Health check endpoint
│   │   ├── error.tsx                   ← Route-level error boundary
│   │   ├── not-found.tsx               ← 404 page
│   │   ├── layout.tsx                  ← Root layout (fonts, metadata, Providers)
│   │   └── page.tsx                    ← Home page
│   ├── components/
│   │   ├── feedback/
│   │   │   ├── dashboard-stats.tsx     ← TanStack Query client component
│   │   │   └── error-boundary.tsx      ← Granular React error boundary
│   │   ├── forms/
│   │   │   ├── form-field.tsx          ← Accessible Label+Input+error wrapper
│   │   │   └── login-form.tsx          ← RHF + Zod + Server Action form
│   │   ├── layout/
│   │   │   └── site-header.tsx         ← RSC header with logout action
│   │   ├── providers/
│   │   │   └── providers.tsx           ← TanStack Query provider (client)
│   │   └── ui/
│   │       ├── button.tsx              ← CVA button variants
│   │       ├── card.tsx                ← Card compound component
│   │       ├── input.tsx               ← Styled input
│   │       └── label.tsx               ← Radix label
│   ├── hooks/
│   │   ├── use-api-mutation.ts         ← Typed useMutation wrapper
│   │   └── use-local-storage.ts        ← SSR-safe localStorage hook
│   ├── lib/
│   │   ├── api/client.ts               ← Typed isomorphic fetch wrapper
│   │   ├── auth/actions.ts             ← login / logout / getCurrentUser
│   │   ├── env.ts                      ← Zod env validation (fails fast)
│   │   ├── utils/cn.ts                 ← clsx + tailwind-merge
│   │   └── validations/common.ts       ← Shared Zod schemas
│   ├── proxy.ts                        ← Next.js 16 route protection
│   ├── stores/
│   │   └── ui-store.ts                 ← Zustand UI state
│   └── types/index.ts                  ← Shared TypeScript types
├── tests/
│   ├── e2e/login.spec.ts               ← Playwright E2E tests
│   └── unit/
│       ├── cn.test.ts                  ← Vitest unit test
│       └── setup.ts                    ← Test setup + mocks
├── .env.example                        ← Required env vars documented
├── .husky/
│   ├── pre-commit                      ← lint-staged on commit
│   └── pre-push                        ← type-check on push
├── .vscode/
│   ├── extensions.json                 ← Recommended extensions
│   └── settings.json                   ← Format on save, ESLint flat config
├── components.json                     ← shadcn v4 config
├── eslint.config.mjs                   ← ESLint v9 flat config
├── next.config.ts                      ← Next.js 16 config
├── playwright.config.ts                ← E2E test config
├── pnpm-workspace.yaml                 ← pnpm v10 security settings
├── prettier.config.mjs                 ← Prettier config
├── tsconfig.json                       ← TypeScript 5.9 strictest config
└── vitest.config.ts                    ← Unit test config
```
