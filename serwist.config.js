// @ts-check
/**
 * Serwist "configurator mode" config.
 *
 * Replaces the old `withSerwistInit(nextConfig)` wrapper in next.config.ts, which tied
 * the service-worker build to webpack's lifecycle and therefore blocked Turbopack.
 * In this mode Serwist runs as a separate `serwist build` step after `next build`,
 * so it is bundler-agnostic (works under Turbopack) and can precache prerendered routes.
 *
 * Docs: https://serwist.pages.dev/docs/next/config
 *
 * Configurator mode inherits @serwist/cli's options, NOT @serwist/next's, so there is
 * no `disable` key here (it is rejected as an unrecognized key). Skipping the service
 * worker in development is handled by the `disable` prop on <SerwistProvider> in
 * src/app/layout.tsx instead.
 *
 * No `additionalPrecacheEntries`: this app has no dedicated /offline route, and
 * prerendered routes are picked up automatically in this mode.
 */
import { serwist } from "@serwist/next/config";

export default serwist({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
});
