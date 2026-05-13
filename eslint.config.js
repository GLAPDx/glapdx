import js from '@eslint/js';
import ts from 'typescript-eslint';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';

export default ts.config(
    js.configs.recommended,
    ...ts.configs.recommended,
    ...svelte.configs['flat/recommended'],
    {
        languageOptions: {
            globals: {
                ...globals.browser,
                ...globals.node,
            },
        },
    },
    {
        files: ['**/*.svelte'],
        languageOptions: {
            parserOptions: {
                parser: ts.parser,
            },
        },
    },
    {
        // .svelte.ts modules use TypeScript syntax -> ensure TS parser is applied
        files: ['**/*.svelte.ts'],
        languageOptions: {
            parser: ts.parser,
        },
    },
    {
        rules: {
            // Allow _-prefixed intentionally-unused variables
            '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
            // SvelteKit uses plain <a href> links, not a router resolve() API
            'svelte/no-navigation-without-resolve': 'off',
        },
    },
    {
        ignores: ['build/', '.svelte-kit/', 'node_modules/', 'cmake-builds/', 'external/', 'static/', 'templates/'],
    },
);
