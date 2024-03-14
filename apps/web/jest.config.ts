import type { Config } from 'jest';
import nextJest from 'next/jest.js';
 
const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
  dir: './',
})
 
// Add any custom config to be passed to Jest
const config: Config = {
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageProvider: 'v8',
  moduleDirectories: [
    "node_modules"
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    "#(.*)": "<rootDir>/node_modules/$1"
  },
  modulePaths: [
    "<rootDir>"
  ],
  roots: [
    "<rootDir>"
  ],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testEnvironment: 'jsdom',
  testMatch: [
    '**/?(*.)+(test).[tj]s?(x)'
  ],
}
 
export default createJestConfig(config);
