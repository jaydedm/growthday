import { defineBackend } from '@aws-amplify/backend';
import { addBaselineTags } from './utils/tags';
import { storage } from './storage/resource';
import {
  configureStratusExample,
  stratusExample
} from './functions/example/resource';

/**
 * Creates the root stack for `stratus` app
 *
 * Naming:
 * Nested stacks in Amplify use short lowercase names, e.g. `storage`, `function`.
 * We use the same pattern for `todo`
 *
 * @see https://docs.amplify.aws/react/build-a-backend/ to add storage, functions, and more
 */
const backend = defineBackend({
  storage,

  // Lambdas
  stratusExample
});

export type Backend = typeof backend;

// Configure lambdas (in nimbus it's called override)
configureStratusExample(backend);

addBaselineTags(backend.stratusExample.resources.lambda);
