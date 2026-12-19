const expoConfig = require('eslint-config-expo/flat');

module.exports = [
  ...expoConfig,
  {
    ignores: [
      'kitanda-handoff/**',
      'supabase/functions/**',
      'node_modules/**',
      '.expo/**',
      'dist/**',
      'ios/**',
      'android/**',
    ],
  },
  {
    rules: {
      'react/react-in-jsx-scope': 'off',
    },
  },
];
