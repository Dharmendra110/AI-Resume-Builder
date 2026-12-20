import js from "@eslint/js";

import globals from "globals";

import react from "eslint-plugin-react";

import reactHooks from "eslint-plugin-react-hooks";

import reactRefresh from "eslint-plugin-react-refresh";

import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores([
    "dist/**",
    "dist-isolated/**",
    "node_modules/**",
    "playwright-report/**",
    "test-results/**",
    "performance-report/**",
    ".lighthouseci/**",
    "lighthouse-report/**",
    "coverage/**",
  ]),

  // General JavaScript rules

  {
    files: ["**/*.{js,jsx,mjs}"],

    extends: [js.configs.recommended],

    languageOptions: {
      ecmaVersion: "latest",

      sourceType: "module",

      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },

    rules: {
      "no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",

          caughtErrorsIgnorePattern: "^_",
        },
      ],

      "no-debugger": "error",
    },
  },

  // React application

  {
    files: ["src/**/*.{js,jsx}"],

    extends: [reactHooks.configs.flat.recommended, reactRefresh.configs.vite],

    plugins: {
      react,
    },

    languageOptions: {
      globals: globals.browser,
    },

    rules: {
      "react/jsx-uses-vars": "error",

      "react-hooks/rules-of-hooks": "error",

      "react-hooks/exhaustive-deps": "error",
    },
  },

  // Node.js and unit test files

  {
    files: ["*.config.js", "tests/**/*.{js,mjs}", "scripts/**/*.{js,mjs}"],

    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },

  // JSX render-count fixtures use jsdom and React.
  {
    files: ["tests/fixtures/**/*.jsx"],
    plugins: { react },
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: { "react/jsx-uses-vars": "error" },
  },

  // Playwright E2E test files

  {
    files: ["e2e/**/*.{js,mjs}"],

    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.browser,
      },
    },
  },
]);
