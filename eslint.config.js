import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// Rules for mistakes this site has already made. Each selector describes a shape in the code.
const learnedTheHardWay = [
  {
    selector: "AssignmentExpression[left.property.name='href'] > .right:matches(CallExpression[callee.name=/mailto/i], Literal[value=/^mailto:/], TemplateLiteral[quasis.0.value.raw=/^mailto:/])",
    message: "This opens the visitor's email app and sends nothing. Send the form to a server, then say on the page that it arrived.",
  },
  {
    // The same thing in two steps: const link = mailtoLink(data); window.location.href = link;
    selector: "AssignmentExpression[left.object.property.name='location'][left.property.name='href'] > Identifier.right",
    message: "If this address starts with mailto:, it opens the visitor's email app and sends nothing. Send the form to a server, then say on the page that it arrived.",
  },
  {
    selector: "JSXOpeningElement[name.name='video']:has(JSXAttribute[name.name='autoPlay']):not(:has(JSXAttribute[name.name='controls']))",
    message: 'A video that starts by itself needs a way to pause it (WCAG 2.2.2). Add controls.',
  },
  {
    selector: "JSXOpeningElement[name.name='a'] > JSXAttribute[name.name='href'][value.value=/^\\//]",
    message: 'A plain <a> to our own page loads the whole site again. Use SiteLink.',
  },
  {
    selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
    message: 'This runs whatever HTML it is given. Render text or components instead.',
  },
  {
    selector: "JSXAttribute[name.name='target']",
    message: 'Links on this site open in the same tab, so the Back button always works. Leave the choice to the visitor.',
  },
  {
    selector: "CallExpression[callee.property.name='open'][callee.object.name='window']",
    message: 'This opens a new tab, so the Back button stops working. Use a link.',
  },
];

export default defineConfig([
  globalIgnores(['dist', 'test-results', 'playwright-report']),
  // No "eslint-disable" comments. An old problem goes in eslint-suppressions.json, where a reviewer sees it.
  { linterOptions: { noInlineConfig: true } },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [jsxA11y.flatConfigs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
    rules: {
      'no-restricted-syntax': ['error', ...learnedTheHardWay],
      // Areas that scroll need keyboard focus, and this rule can't tell which ones scroll.
      'jsx-a11y/no-noninteractive-tabindex': 'off',
    },
  },
  {
    files: ['tests/**', 'e2e/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "CallExpression[callee.property.name=/^(?:skip|only|todo|fixme)$/]",
          message: 'A switched-off test looks like a passing one. Fix the test, or delete it and say why.',
        },
      ],
    },
  },
  { files: ['scripts/**'], languageOptions: { globals: globals.node } },
  // This config also holds code that runs in the page.
  { files: ['scripts/worst-case.config.mjs'], languageOptions: { globals: globals.browser } },
]);
