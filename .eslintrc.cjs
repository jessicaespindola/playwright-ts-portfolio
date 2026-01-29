module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: ['./tsconfig.json'],
    tsconfigRootDir: __dirname
  },
  env: { node: true, es2021: true },
  extends: [
    'airbnb-base',
    'airbnb-typescript/base',
    'plugin:@typescript-eslint/recommended',
    'plugin:prettier/recommended',
    'prettier'
  ],
  plugins: ['@typescript-eslint'],
  rules: {
    'import/no-extraneous-dependencies': [
      'error',
      {
        devDependencies: [
          'tests/**',
          'playwright.config.ts',
          '**/*.spec.ts',
          '**/*.test.ts'
        ]
      }
    ],
    'no-console': 'warn',
    '@typescript-eslint/explicit-function-return-type': 'off'
  },
  settings: { 'import/resolver': { typescript: {} } }
};