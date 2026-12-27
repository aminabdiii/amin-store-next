import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores([".next/**", "out/**", "test-results/**", "playwright-report/**", "next-env.d.ts"]),
  {
    files: ["src/**/*.jsx", "src/ui/MediaImage.tsx"],
    rules: {
      // The NestJS API serves its own media and existing UI supplies image fallbacks.
      "@next/next/no-img-element": "off",
    },
  },
]);
