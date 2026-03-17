import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ─── Cache Components (Next.js 16) ────────────────────────────────────────
  // Enables "use cache" directive + Partial Pre-Rendering.
  // All code is dynamic-by-default; caching is explicit opt-in.
  // Replaces experimental.ppr from Next.js 14/15.
  cacheComponents: true,

  // ─── React Compiler (stable in Next.js 16) ───────────────────────────────
  // Automatic memoisation — lets you delete most useMemo/useCallback calls.
  // Enable after verifying your component tree is compatible.
  // reactCompiler: true,

  experimental: {
    // Turbopack filesystem cache: persists artifacts between dev restarts.
    // Significant DX win on large projects. Beta in 16.x.
    turbopackFileSystemCacheForDev: true,

    // Typed routes: catch broken <Link href="..."> values at compile time.
    typedRoutes: true,

    // Increase limit only if uploading files via Server Actions.
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },

  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
