import { defineFunction } from '@aws-amplify/backend';

export const userMigration = defineFunction({
  name: 'user-migration',
  entry: './handler.ts',
  environment: {
    LOG_LEVEL: 'INFO'
  }
});
