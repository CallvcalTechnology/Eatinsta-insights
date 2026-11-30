// From eatinsta-pos-admin 8e87bcb (eslint.config.mjs), changed for Insights: react/no-danger is an error (m4); keep the rest in step.
// From pos-business ee9e134; keep in step.
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Raw HTML is forbidden (EATINSTA_M2A_INSIGHTS_PLAN m4): every name a
    // phone sent is text, shown through displayText, never markup.
    rules: {
      "react/no-danger": "error",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Node-only dev scripts: CommonJS is correct for them, and the
    // TypeScript/React rulesets here do not apply.
    "docs/**/*.js",
  ]),
]);

export default eslintConfig;
