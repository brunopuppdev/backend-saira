
import js from '@eslint/js';
import globals from 'globals';
import prettier from 'eslint-plugin-prettier';
import prettierConfig from 'eslint-config-prettier';

export default [
    {
        ignores: [
            'dist/**',
            'node_modules/**',
            'coverage/**',
        ],
    },
    js.configs.recommended,
    {
        files: ['**/*.js', '**/*.mjs'],
        languageOptions: {
            ecmaVersion: 2020,
            sourceType: 'module',
            globals: {
                ...globals.node,
                ...globals.es2020,
            },
        },
        plugins: {
            prettier,
        },
        rules: {
            'prettier/prettier': [
                'error',
                {
                    endOfLine: 'auto',
                    singleQuote: true,
                    trailingComma: 'all',
                    semi: true,
                    printWidth: 80,
                    tabWidth: 2,
                    useTabs: false,
                    bracketSpacing: true,
                    arrowParens: 'avoid',
                },
            ],
        },
    },
    // Configuração específica para arquivos do MongoDB
    {
        files: ['docker/mongo-init.js'],
        languageOptions: {
            ecmaVersion: 2020,
            sourceType: 'script', // MongoDB não usa modules
            globals: {
                ...globals.node,
                // Globais específicas do MongoDB - 'writable' permite reatribuição
                db: 'writable',
                print: 'readonly',
                printjson: 'readonly',
                use: 'readonly',
                load: 'readonly',
                cat: 'readonly',
                version: 'readonly',
                quit: 'readonly',
                exit: 'readonly',
            },
        },
        plugins: {
            prettier,
        },
        rules: {
            'no-undef': 'error',
            'no-global-assign': 'off', // Desabilitar para MongoDB
            'prettier/prettier': [
                'error',
                {
                    endOfLine: 'auto',
                    singleQuote: true,
                    trailingComma: 'all',
                    semi: true,
                    printWidth: 80,
                    tabWidth: 2,
                    useTabs: false,
                    bracketSpacing: true,
                    arrowParens: 'avoid',
                },
            ],
        },
    },
    prettierConfig,
];