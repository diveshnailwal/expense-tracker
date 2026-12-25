// @ts-check
import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import prettier from 'eslint-config-prettier'
import globals from 'globals'

export default tseslint.config(
  // Never lint generated or built code
  {
    ignores: ['**/dist/**', '**/generated/**', '**/.turbo/**', '**/node_modules/**', '**/.expo/**']
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,

  // Type-aware rules for TS files — these need tsconfig, so they can catch async bugs
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parserOptions: {
        projectService: {
          // Root-level config files aren't part of any tsconfig — lint them with a default one
          allowDefaultProject: ['apps/*/prisma.config.ts']
        },
        tsconfigRootDir: import.meta.dirname
      },
      globals: globals.node
    },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
      // Express 5 handles async route handlers — only flag promises in places like if()
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { arguments: false } }
      ],
      // `_next`, `_req` etc. are intentionally unused
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }
      ]
    }
  },

  // Config files like this one are plain JS
  { files: ['**/*.{js,mjs,cjs}'], languageOptions: { globals: globals.node } },

  // Must be last: turns off style rules that would fight with Prettier
  prettier
)
