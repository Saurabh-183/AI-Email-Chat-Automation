module.exports = {
  root: true,
  extends: [
    'next/core-web-vitals',
    'plugin:@typescript-eslint/recommended',
    'plugin:import/recommended',
    'prettier' // disables rules conflicting with Prettier
  ],
  plugins: ['@typescript-eslint', 'import'],
  rules: {
    // =============================
    // React / Next
    // =============================
    'jsx-a11y/alt-text': 'off',
    'react/display-name': 'off',
    'react/no-children-prop': 'off',
    '@next/next/no-img-element': 'off',
    '@next/next/no-page-custom-font': 'off',

    // =============================
    // TypeScript
    // =============================
    '@typescript-eslint/consistent-type-imports': 'off',
    '@typescript-eslint/ban-ts-comment': 'off',
    '@typescript-eslint/no-explicit-any': 'off',
    '@typescript-eslint/no-non-null-assertion': 'off',
    '@typescript-eslint/no-var-requires': 'off',

    // Clean unused vars — only warn
    '@typescript-eslint/no-unused-vars': [
      'warn',
      {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_',
        ignoreRestSiblings: true
      }
    ],

    // =============================
    // Import Order (Soft — no spacing warnings)
    // =============================
    'import/order': [
      'off' // ✅ disables import sorting/spacing warnings entirely
    ],
    'import/newline-after-import': 'off',

    // =============================
    // Formatting & Whitespace
    // =============================
    'newline-before-return': 'off',
    'padding-line-between-statements': 'off',

    // =============================
    // Comments
    // =============================
    'lines-around-comment': [
      'warn',
      {
        beforeBlockComment: true,
        allowBlockStart: true,
        allowObjectStart: true,
        allowArrayStart: true
      }
    ],

    // =============================
    // Misc
    // =============================
    'no-console': 'off',
    'no-debugger': 'warn',
    '@typescript-eslint/ban-types': 'off'
  },
  settings: {
    react: { version: 'detect' },
    'import/parsers': {
      '@typescript-eslint/parser': ['.ts', '.tsx']
    },
    'import/resolver': {
      typescript: {
        project: './tsconfig.json'
      }
    }
  },
  overrides: [
    {
      files: ['*.ts', '*.tsx'],
      rules: {
        '@typescript-eslint/explicit-module-boundary-types': 'off'
      }
    }
  ]
}
