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
    ".open-next/**",
    ".wrangler/**",
    "dist/ifm-static/**",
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
    "archive/**",
    // Generated service worker (Serwist/Workbox output) + local scratch/debug files
    "public/sw.js",
  ]),
  {
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "lucide-react",
              importNames: ["Scan", "QrCode", "Building2", "Banknote", "Pencil", "CloudOff", "RefreshCw", "WifiOff", "CalendarClock", "UserCheck"],
              message: "This icon is known to break the build due to type resolution issues in lucide-react v1.14.0. Please use a working equivalent as described in AGENTS.md.",
            },
          ],
        },
      ],
    },
  },
]);

export default eslintConfig;
