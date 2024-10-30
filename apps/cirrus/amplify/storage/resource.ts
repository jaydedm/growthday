import { defineStorage } from '@aws-amplify/backend';
import { Backend } from '../backend';
import { addBaselineTags } from '../utils/tags';

// Constants
const BUCKET_PERSONALIZE = 'personalize-datasets';

// Create personalize bucket
export const storage = defineStorage({
  name: BUCKET_PERSONALIZE,
  access: () => ({})
});

export const configureStorage = (backend: Backend) => {
  const cfnBucket = backend.storage.resources.cfnResources.cfnBucket;
  addBaselineTags(cfnBucket);
};
