import type { Config } from 'jest';

const config: Config = {
  setupFiles: ['<rootDir>/test/setup-env.ts'],
  verbose: true,
  moduleNameMapper: {
    '^src/(.*)$': '<rootDir>/src/$1',
  },
};

export default config;
