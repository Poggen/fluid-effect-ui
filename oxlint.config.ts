import { defineConfig } from 'oxlint'

export default defineConfig({
  plugins: ['typescript', 'promise', 'unicorn'],
  categories: { correctness: 'error' },
  ignorePatterns: [
    '**/node_modules/**',
    '**/dist/**',
    '**/.verification/**',
    '**/*-engine.js',
    '**/engine.js',
  ],
  rules: {
    'typescript/no-explicit-any': 'error',
    'typescript/no-non-null-assertion': 'error',
    'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
  },
})
