import path from 'node:path'
import { defineConfig, type OxlintOverride } from 'oxlint'
import { hookPattern, nativeMarkerHooks } from './scripts/native/style-hooks.ts'

const cssHooks = hookPattern()

export default defineConfig({
  plugins: ['typescript', 'promise', 'unicorn'],
  categories: { correctness: 'error' },
  jsPlugins: [
    'eslint-plugin-better-tailwindcss',
    { name: 'native-ui', specifier: './scripts/native/oxlint-plugin-native-ui.ts' },
  ],
  settings: {
    'better-tailwindcss': {
      cwd: path.join(import.meta.dirname, 'effect-ui/showcase'),
      entryPoint: path.join(import.meta.dirname, 'effect-ui/showcase/src/styles.css'),
      detectComponentClasses: true,
      selectors: {
        extends: [
          { kind: 'callee', name: '^class$', match: [{ type: 'strings' }] },
          {
            kind: 'callee',
            name: '^.*$',
            match: [{ type: 'objectValues', path: '(?:^|\\.)(?:className|[A-Za-z]+ClassName)$' }],
          },
          { kind: 'variable', name: '^.*Class(?:Name)?$', match: [{ type: 'strings' }] },
        ],
      },
    },
  },
  overrides: [
    {
      files: [
        'effect-ui/fluid/**/*.ts',
        'effect-ui/charts/**/*.ts',
        'effect-ui/ramka/src/**/*.ts',
        'effect-ui/showcase/src/**/*.ts',
      ],
      rules: {
        'better-tailwindcss/no-unknown-classes': ['error', { ignore: [cssHooks] }],
        'better-tailwindcss/no-conflicting-classes': 'error',
        'native-ui/ownership': 'error',
        'typescript/ban-ts-comment': [
          'error',
          { 'ts-expect-error': true, 'ts-ignore': true, 'ts-nocheck': true, 'ts-check': false },
        ],
      },
    },
    ...nativeMarkerHooks.map<OxlintOverride>(({ file, names }) => ({
      files: [file],
      rules: {
        'better-tailwindcss/no-unknown-classes': [
          'error',
          { ignore: [cssHooks, '^(?:' + names.join('|') + ')$'] },
        ],
      },
    })),
    {
      files: ['**/*.test.ts', '**/*.test-d.ts'],
      rules: {
        'typescript/ban-ts-comment': [
          'error',
          {
            'ts-expect-error': 'allow-with-description',
            'ts-ignore': true,
            'ts-nocheck': true,
            'ts-check': false,
            minimumDescriptionLength: 10,
          },
        ],
      },
    },
    {
      files: [
        'effect-ui/fluid/**/*-browser*/**',
        'effect-ui/fluid/**/*-browser*.ts',
        'effect-ui/charts/**/*-browser*/**',
        'effect-ui/charts/**/*-browser*.ts',
        'effect-ui/ramka/src/gallery/test/**',
      ],
      rules: {
        'better-tailwindcss/no-unknown-classes': 'off',
        'better-tailwindcss/no-conflicting-classes': 'off',
      },
    },
  ],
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
