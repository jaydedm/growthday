import { defineBackend } from '@aws-amplify/backend';
import { storage } from './storage/resource';
import { addPersonalizePolicy } from './storage/policy';

/**
 * @see https://docs.amplify.aws/react/build-a-backend/ to add storage, functions, and more
 */
const backend = defineBackend({
  storage
});

export type Backend = typeof backend;

addPersonalizePolicy(backend)
