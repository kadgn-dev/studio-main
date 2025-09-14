// eslint.config.js
import js from '@eslint/js';
import typescript from '@typescript-eslint/eslint-plugin';
import typescriptParser from '@typescript-eslint/parser';
import importPlugin from 'eslint-plugin-import';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default [
  // Global ignores (must be at the top level)
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      '.next/types/**', // Explicitly ignore generated types
      'out/**',
      '*.min.js',
      'dist/**',
      'build/**',
      'coverage/**',
      '**/*.d.ts' // Ignore TypeScript declaration files
    ],
  },

  // Test files configuration (additional test-specific rules)
  {
    files: ['**/*.{test,spec}.{js,jsx,ts,tsx}'],
    rules: {
      // Allow any type in test files for mocking
      '@typescript-eslint/no-explicit-any': 'off',
      // Allow unused vars in test files for test setup
      '@typescript-eslint/no-unused-vars': 'off',
    },
  },

  // Base configuration (shared by all files)
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.jest, // Add Jest globals globally
        React: 'readonly',
        JSX: 'readonly',
        process: 'readonly',
        global: 'readonly',
        NodeJS: 'readonly',
        gtag: 'readonly',
      },
      parserOptions: {
        ecmaFeatures: { jsx: true }, // Enables JSX in JS/JSX files
      },
    },
    plugins: {
      '@typescript-eslint': typescript,
      react,
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y,
      import: importPlugin,
    },
    rules: {
      ...js.configs.recommended.rules,
      'no-unused-vars': 'off', // Handled by @typescript-eslint/no-unused-vars
      'prefer-const': 'error',
    },
  },

  // TypeScript-specific rules (applies to .ts and .tsx)
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parser: typescriptParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
        project: './tsconfig.json', // 👈 Critical for type-aware linting
      },
    },
    plugins: {
      '@typescript-eslint': typescript,
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': ['warn', { 
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_',
      }],
      '@typescript-eslint/no-require-imports': 'warn',
      '@typescript-eslint/no-unsafe-function-type': 'warn',
      '@typescript-eslint/consistent-type-imports': 'warn',
      '@typescript-eslint/consistent-type-definitions': ['warn', 'interface'],
      '@typescript-eslint/prefer-optional-chain': 'warn',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/await-thenable': 'warn',
    },
  },

  // React-specific rules (all React files)
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: { react, 'react-hooks': reactHooks }, // Already in base, but re-declaring here is fine
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react/jsx-no-undef': 'error',
      'react/no-unescaped-entities': 'warn',
      'react/react-in-jsx-scope': 'off', // React 17+ auto-imports
      'react/prop-types': 'off', // Use TypeScript instead
      'react/jsx-uses-react': 'off', // React 17+
      'react/jsx-uses-vars': 'error',
      'react/jsx-no-script-url': 'error',
      'react/jsx-no-constructed-context-values': 'warn',
      'react/jsx-no-useless-fragment': 'warn',
      'react/jsx-key': 'error',
      'react/jsx-no-duplicate-props': 'error',
    },
    settings: {
      react: { version: 'detect' },
    },
  },

  // Import ordering and rules
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: { import: importPlugin },
    settings: {
      'import/resolver': {
        typescript: {}, // <- Add this!
      },
    },
    rules: {
      'import/order': [
        'warn',
        {
          groups: [
            'builtin',     // node built-ins
            'external',    // npm deps
            'internal',    // alias paths (e.g., @/...)
            'parent',      // ../
            'sibling',     // ./sibling
            'index',       // ./index
            'type',        // import type ...
            'object',      // destructured objects
          ],
          pathGroups: [
            {
              pattern: 'react',
              group: 'external',
              position: 'before',
            },
            {
              pattern: 'next/**',
              group: 'external',
              position: 'before',
            },
          ],
          pathGroupsExcludedImportTypes: ['react'], // Don't treat React as internal
          'newlines-between': 'always',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
        },
      ],
      'import/no-duplicates': 'warn',
      'import/no-unresolved': 'warn', // ✅ Now enabled with TypeScript resolver
      'import/named': 'off',
      'import/namespace': 'off',
      'import/default': 'off',
      'import/export': 'off',
    },
  },

  // Accessibility rules
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: { 'jsx-a11y': jsxA11y },
    rules: {
      // ❗ Errors (strict)
      'jsx-a11y/alt-text': 'error',
      'jsx-a11y/anchor-has-content': 'error',
      'jsx-a11y/anchor-is-valid': 'error',
      'jsx-a11y/aria-props': 'error',
      'jsx-a11y/aria-proptypes': 'error',
      'jsx-a11y/aria-role': 'error',
      'jsx-a11y/aria-unsupported-elements': 'error',
      'jsx-a11y/click-events-have-key-events': 'error',
      'jsx-a11y/heading-has-content': 'error',
      'jsx-a11y/html-has-lang': 'error',
      'jsx-a11y/img-redundant-alt': 'error',
      'jsx-a11y/no-access-key': 'error',
      'jsx-a11y/role-has-required-aria-props': 'error',
      'jsx-a11y/role-supports-aria-props': 'error',
      'jsx-a11y/scope': 'error',
      'jsx-a11y/tabindex-no-positive': 'error',

      // ⚠️ Warnings (helpful but not critical)
      'jsx-a11y/aria-activedescendant-has-tabindex': 'warn',
      'jsx-a11y/iframe-has-title': 'warn',
      'jsx-a11y/interactive-supports-focus': 'warn',
      'jsx-a11y/label-has-associated-control': 'warn',
      'jsx-a11y/mouse-events-have-key-events': 'warn',
      'jsx-a11y/no-autofocus': 'warn',
      'jsx-a11y/no-distracting-elements': 'warn',
      'jsx-a11y/no-interactive-element-to-noninteractive-role': 'warn',
      'jsx-a11y/no-noninteractive-element-interactions': 'warn',
      'jsx-a11y/no-noninteractive-element-to-interactive-role': 'warn',
      'jsx-a11y/no-noninteractive-tabindex': 'warn',
      'jsx-a11y/no-redundant-roles': 'warn',
      'jsx-a11y/no-static-element-interactions': 'warn',
    },
  },
];