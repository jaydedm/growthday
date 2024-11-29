import type { Config } from 'jest';
import nextJest from 'next/jest';

const esModules = [
  'next-i18n-router',
  'flat',
  'change-case',
  '@mui/material/styles',
  'lodash-es',
  'next-auth',
  '@auth/core',
  'react-timezone-select',
  '@vidstack/react',
  '@panva/hkdf',
  'jose',
  'preact',
  'preact-render-to-string',
  'oauth4webapi',
  'swiper',
  '@braze/web-sdk'
].join('|');

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
  dir: './'
});

// Add any custom config to be passed to Jest
const config: Config = {
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageProvider: 'v8',
  moduleDirectories: ['node_modules'],
  modulePathIgnorePatterns: ['<rootDir>/amplify/'],
  moduleNameMapper: {
    '#node-web-compat': './node-web-compat-node.js',
    '^@/jest/(.*)$': '<rootDir>/jest/$1',
    'mui-tiptap-styles': '<rootDir>/node_modules/mui-tiptap/dist/cjs/styles',
    '^@/(.*)$': '<rootDir>/src/$1',
    '^~/(.*)$': '<rootDir>/public/$1',
    '#(.*)': '<rootDir>/node_modules/$1',
    'next-auth/react': '<rootDir>/__mocks__/next-auth-react.ts',
    '@auth/core/(.*)': '<rootDir>/node_modules/@auth/core/$1',
    'next-auth/(.*)': '<rootDir>/node_modules/next-auth/$1',
    'swiper/css': '<rootDir>/node_modules/swiper/swiper.css',
    'swiper/css/navigation':
      '<rootDir>/node_modules/swiper/modules/navigation.css',
    '^react-timezone-select$':
      '<rootDir>/node_modules/react-timezone-select/dist/index.js'
  },
  modulePaths: ['<rootDir>'],
  roots: ['<rootDir>'],
  setupFilesAfterEnv: ['<rootDir>/jest/jest.setup.ts'],
  testEnvironment: '<rootDir>/jest/jsdom-extended.ts',
  testMatch: ['**/?(*.)+(test).[tj]s?(x)'],
  globalSetup: '<rootDir>/jest/jest.global-setup.ts',
  testTimeout: 10000
};

module.exports = async () => {
  const nextJestConfig = await createJestConfig(config)();
  return {
    ...nextJestConfig,
    transform: {
      ...nextJestConfig.transform,
      '^.+\\.(gql|graphql)$': '@graphql-tools/jest-transform',
      '^.+\\.(js|jsx|ts|tsx|mjs)$': [
        'babel-jest',
        {
          presets: ['next/babel'],
          plugins: [
            'macros',
            '@babel/plugin-transform-private-methods',
            '@babel/plugin-transform-class-static-block'
          ]
        }
      ]
    },
    transformIgnorePatterns: [
      ...(nextJestConfig.transformIgnorePatterns ?? []).filter(
        (pattern) => !pattern.includes('node_modules')
      ),
      `node_modules/(?!(${esModules}))`
    ]
  };
};
