import react from 'eslint-plugin-react'
import hooks from 'eslint-plugin-react-hooks'
import a11y from 'eslint-plugin-jsx-a11y'
import globals from 'globals'
export default [{ ignores: ['dist/**', 'public/**', 'node_modules/**'] }, { files: ['**/*.{js,jsx}'], languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: globals.browser, parserOptions: { ecmaFeatures: { jsx: true } } }, plugins: { react, 'react-hooks': hooks, 'jsx-a11y': a11y }, settings: { react: { version: 'detect' } }, rules: { ...react.configs.recommended.rules, ...hooks.configs.recommended.rules, ...a11y.configs.recommended.rules, 'react/react-in-jsx-scope': 'off', 'react/prop-types': 'off', 'no-unused-vars': ['error', { argsIgnorePattern: '^_' }], 'no-undef': 'error' } }]
