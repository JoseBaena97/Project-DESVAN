// Configuración de ESLint común a todo el monorepo (web, shared y móvil).
// Uso desde la raíz: npm run lint · npm run lint:fix
import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import prettier from "eslint-config-prettier";

export default [
    {
        ignores: [
            "**/node_modules/**",
            "**/.venv/**",
            "**/venv/**",
            "**/dist/**",
            "**/build/**",
            "**/.expo/**",
            "**/android/**",
            "**/ios/**",
            "migrations/**",
            "src/**", // backend Flask (Python)
            "api/**",
        ],
    },

    js.configs.recommended,

    // Código de React (web y móvil)
    {
        files: ["apps/**/*.{js,jsx}", "packages/**/*.{js,jsx}"],
        plugins: { react, "react-hooks": reactHooks },
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            parserOptions: { ecmaFeatures: { jsx: true } },
        },
        settings: { react: { version: "detect" } },
        rules: {
            ...react.configs.recommended.rules,
            ...react.configs["jsx-runtime"].rules,
            // reglas clásicas de hooks (sin las del React Compiler)
            "react-hooks/rules-of-hooks": "error",
            "react-hooks/exhaustive-deps": "warn",
            // el proyecto no usa PropTypes de forma sistemática
            "react/prop-types": "off",
            "react/no-unescaped-entities": "off",
            "no-unused-vars": [
                "warn",
                { args: "none", ignoreRestSiblings: true, varsIgnorePattern: "^_" },
            ],
            "no-empty": ["warn", { allowEmptyCatch: true }],
        },
    },

    // Web: código de navegador
    {
        files: ["apps/web/**/*.{js,jsx}"],
        languageOptions: { globals: { ...globals.browser } },
    },

    // Móvil: React Native (Expo). process.env.EXPO_PUBLIC_* lo sustituye Expo al compilar
    {
        files: ["apps/mobile/**/*.{js,jsx}"],
        languageOptions: {
            globals: {
                __DEV__: "readonly",
                process: "readonly",
                fetch: "readonly",
                console: "readonly",
                setTimeout: "readonly",
                clearTimeout: "readonly",
                setInterval: "readonly",
                clearInterval: "readonly",
                FormData: "readonly",
                AbortController: "readonly",
                // imágenes locales: require("../assets/…png")
                require: "readonly",
            },
        },
    },

    // Configuración de herramientas (vite.config.js, etc.): Node
    {
        files: ["**/*.config.{js,mjs,cjs}", "**/vite.config.js"],
        languageOptions: { globals: { ...globals.node } },
    },

    // Shared: sin DOM ni React Native, solo lo común a ambos
    {
        files: ["packages/shared/**/*.js"],
        languageOptions: {
            globals: {
                fetch: "readonly",
                console: "readonly",
                setTimeout: "readonly",
                clearTimeout: "readonly",
                URLSearchParams: "readonly",
                FormData: "readonly",
                AbortController: "readonly",
            },
        },
    },

    // Desactiva las reglas de estilo que se pisan con Prettier
    prettier,
];
