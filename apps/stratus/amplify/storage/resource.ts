import { defineStorage } from '@aws-amplify/backend';

const STRATUS_BUCKET = 'stratus-bucket';

export const storage = defineStorage({
  name: STRATUS_BUCKET,
  access: () => ({})
});
