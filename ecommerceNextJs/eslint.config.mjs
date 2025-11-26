import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "public/**",
      "build/**",
      "next-env.d.ts",
      "vendor/**",
    ],
  },
  {
    files: ["**/*.{ts,tsx}", "**/*.mjs"],
    rules: {
      // Allow explicit `any` in this codebase to reduce noisy warnings during development.
      "@typescript-eslint/no-explicit-any": "off",
      // Relax ban on ts-comments to allow pragmatic use of @ts-expect-error / @ts-ignore
      // in places where gradual typing is necessary. Consider re-enabling later.
      "@typescript-eslint/ban-ts-comment": "off",
    },
  },
];

export default eslintConfig;
