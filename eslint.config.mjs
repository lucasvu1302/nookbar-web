import astro from "eslint-plugin-astro";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

// `pnpm lint` covers the .astro templates and the React hooks rules too (R7 of SPEC-WEB-2026-11-28-001).
export default tseslint.config(
  {
    ignores: ["dist/**", ".astro/**", "node_modules/**", "coverage/**"],
  },
  ...tseslint.configs.recommended,
  ...astro.configs["flat/recommended"],
  {
    files: ["**/*.tsx", "**/*.ts"],
    ...reactHooks.configs.flat["recommended-latest"],
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/consistent-type-imports": "error",
    },
  },
);
