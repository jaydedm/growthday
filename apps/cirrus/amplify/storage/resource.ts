import { defineStorage } from '@aws-amplify/backend';

// Constants
const BUCKET_PERSONALIZE = 'personalize-datasets';

// Create personalize bucket
export const storage = defineStorage({
  name: BUCKET_PERSONALIZE,
  access: () => ({})
});
