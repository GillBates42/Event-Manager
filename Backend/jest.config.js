/** @type {import('ts-jest').JestConfigWithTsJest} **/
module.exports = {
  testEnvironment: 'node',
  transform: {
    '^.+.tsx?$': [
      'ts-jest',
      {
        tsconfig: {
          isolatedModules: true,
          types: ['node', 'jest'],
        },
        diagnostics: {
          ignoreCodes: [151002],
        },
      },
    ],
  },
  // ignore files from test/helpers
  testPathIgnorePatterns: ['<rootDir>/test/helpers/'],
  coveragePathIgnorePatterns: ['<rootDir>/test/helpers/'],
  // increase default timeout to accommodate container-based tests when run
  testTimeout: 30000,
};
    