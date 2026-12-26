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
    // Vendored agent skills (installed via `skills add`, tracked in
    // skills-lock.json). Third-party content, not project source — linting it
    // reports errors in other people's fixtures and scripts.
    ".agents/**",
    ".claude/skills/**",
  ]),
]);

export default eslintConfig;
