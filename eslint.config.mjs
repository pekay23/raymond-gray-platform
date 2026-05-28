import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Generated files - don't lint these
    "src/generated/**",
    "node_modules/**",
    "*.generated.*",
    "lint.json",
    "parse-lint.js",
    "raymond-gray-handoff/**",
    // Generated service worker (Serwist/Workbox output) + local scratch/debug files
    "public/sw.js",
    "scratch_query.js",
    "test-prisma.ts",
  ]),
]);

export default eslintConfig;
