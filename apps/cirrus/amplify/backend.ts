import { defineBackend } from '@aws-amplify/backend';
import { storage } from './storage/resource';
import { addPersonalizePolicy } from './storage/policy';
import {
  copyDatasetsFromBucket,
  configureCopyDatasetsFromBucket
} from './functions/datasets/copy-from-bucket/resource';
import { PersonalizeStack } from './personalize/resource';
import { PERSONALIZE_DATASETS_BUCKET } from './constants';
import {
  configureRecommenderCreator,
  recommenderCreator
} from './functions/recommender/resource';
import {
  configureDynamoStreamEntityPutItem,
  dynamoStreamEntityPutItem
} from './functions/dynamodb/entity-put-item/resource';
import { SsmParameterResolver } from './utils/parameter-store';
import { EventStack } from './events/resource';
import {
  configureDynamoStreamUserLifescoreSync,
  dynamoStreamUserLifescoreSync
} from './functions/dynamodb/user-life-score-sync/resource';

/**
 * Creates the root stack for `cirrus` app
 *
 * Naming:
 * Nested stacks in Amplify use short lowercase names, e.g. `storage`, `function`.
 * We use the same pattern for `event`, `personalize`, etc.
 *
 * @see https://docs.amplify.aws/react/build-a-backend/ to add storage, functions, and more
 */
const backend = defineBackend({
  storage,

  // Lambdas
  copyDatasetsFromBucket,
  dynamoStreamEntityPutItem,
  dynamoStreamUserLifescoreSync,
  recommenderCreator
});

export type Backend = typeof backend;

// SSM custom parameter resolver
const ssmParamResolver = new SsmParameterResolver(backend.createStack('ssm'));

// Define access
addPersonalizePolicy(backend);

// Configure dataset lambda
configureCopyDatasetsFromBucket(backend);

// Event bus and interactions SQS
new EventStack(
  backend.createStack('event'),
  ssmParamResolver,
  'EventResources'
);

// Personalize API
const personalizeApi = new PersonalizeStack(
  backend.createStack('personalize'),
  'PersonalizeApi',
  PERSONALIZE_DATASETS_BUCKET
);

// Configure recommender lambda
configureRecommenderCreator(
  backend,
  personalizeApi.datasetGroup.attrDatasetGroupArn
);

// Configure personalise lambdas
configureDynamoStreamEntityPutItem(
  backend,
  ssmParamResolver,
  personalizeApi.datasetItems.attrDatasetArn
);
configureDynamoStreamUserLifescoreSync(
  backend,
  ssmParamResolver,
  personalizeApi.datasetItems.attrDatasetArn
);
