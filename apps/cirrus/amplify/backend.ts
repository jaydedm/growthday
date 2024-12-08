import { defineBackend } from '@aws-amplify/backend';
import { configureStorage, storage } from './storage/resource';
import { addPersonalizePolicy } from './storage/policy';
import {
  copyDatasetsFromBucket,
  configureCopyDatasetsFromBucket
} from './functions/datasets/copy-from-bucket/resource';
import { PersonalizeStack } from './personalize/resource';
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
import {
  configureEventTrackerEntityInteractions,
  eventTrackerEntityInteractions
} from './functions/event-tracker/entity-interaction/resource';
import { addBaselineTags } from './utils/tags';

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
  eventTrackerEntityInteractions,
  recommenderCreator
});

export type Backend = typeof backend;

// SSM custom parameter resolver
const ssmParamResolver = new SsmParameterResolver(backend.createStack('ssm'));

configureStorage(backend);

// Define access
addPersonalizePolicy(backend);

// Configure dataset lambda
configureCopyDatasetsFromBucket(backend);

// Event bus rule and interactions SQS
const eventStack = new EventStack(
  backend.createStack('event'),
  ssmParamResolver,
  'EventStack'
);

// Personalize API
const personalizeStack = new PersonalizeStack(
  backend.createStack('personalize'),
  'PersonalizeStack',
  backend.storage.resources.bucket,
  ssmParamResolver
);

personalizeStack.node.addDependency(eventStack);

// Configure recommender lambda
configureRecommenderCreator(
  backend,
  personalizeStack.datasetGroup.attrDatasetGroupArn
);

// Configure personalise lambdas
configureDynamoStreamEntityPutItem(
  backend,
  ssmParamResolver,
  personalizeStack.datasetItems.attrDatasetArn,
  eventStack.dynamoStreamEntityDlq
);
configureDynamoStreamUserLifescoreSync(
  backend,
  ssmParamResolver,
  personalizeStack.datasetUserLifescores.attrDatasetArn,
  eventStack.dynamoStreamUserLifescoreDlq
);
configureEventTrackerEntityInteractions(
  backend,
  personalizeStack.eventTracker,
  eventStack
);

addBaselineTags(
  backend.copyDatasetsFromBucket.resources.lambda,
  backend.dynamoStreamEntityPutItem.resources.lambda,
  backend.dynamoStreamUserLifescoreSync.resources.lambda,
  backend.eventTrackerEntityInteractions.resources.lambda,
  backend.recommenderCreator.resources.lambda
);
