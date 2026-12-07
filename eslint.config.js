import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';

// Файли клієнта (React у браузері)
const clientFiles = ['client/src/**/*.{js,jsx}'];

// Готові набори правил React діють лише на файли клієнта
const reactConfigs = [
  react.configs.flat.recommended,
  react.configs.flat['jsx-runtime'],
  reactHooks.configs.flat.recommended,
].map((config) => ({ ...config, files: clientFiles }));

export default [
  {
    ignores: [
      '**/node_modules',
      'client/dist',
      'server/generated',
      'server/data',
      'server/uploads',
      'coverage',
      'playwright-report',
      'test-results',
      'lighthouse-reports',
    ],
  },
  js.configs.recommended,
  {
    files: [
      '*.js',
      'client/*.js',
      'server/**/*.js',
      'shared/**/*.js',
      'scripts/**/*.js',
      'e2e/**/*.js',
    ],
    languageOptions: { globals: globals.node },
  },
  ...reactConfigs,
  {
    files: clientFiles,
    languageOptions: { globals: globals.browser },
    // React 19 не підтримує propTypes
    rules: { 'react/prop-types': 'off' },
    settings: { react: { version: 'detect' } },
  },
];
