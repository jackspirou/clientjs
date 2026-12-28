import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/**', 'src/vendor/**', 'plans/**', 'test-results/**', 'playwright-report/**'] },
  js.configs.recommended,
  { languageOptions: { globals: { ...globals.node, ...globals.browser } } },
  { files: ['src/**/*.js'], languageOptions: { sourceType: 'commonjs' } },
  { files: ['specs/**/*.mjs'], languageOptions: { globals: { ClientJS: 'readonly' } } },
];
