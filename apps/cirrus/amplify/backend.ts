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
import { EventsConstruct } from './events/events-construct';
import {
  configureEventTrackerEntityInteractions,
  eventTrackerEntityInteractions
} from './functions/event-tracker/entity-interaction/resource';
import { addBaselineTags } from './utils/tags';
import { LifeScoreEventsConstruct } from './events/life-score-events-construct';
import {
  configureLifeScoreHandler,
  lifeScoreHandler
} from './functions/life-score-events/resource';
import { SharedConstruct } from './events/shared-construct';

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
  eventTrackerEntityInteractions,
  lifeScoreHandler,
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

const eventStack = backend.createStack('event');

const sharedConstruct = new SharedConstruct(eventStack);

// Resources for dynamo stream and interaction events (event bus, sqs, rule)
const eventsConstruct = new EventsConstruct(
  eventStack,
  ssmParamResolver,
  'EventStack'
);

// Resources for user life scores (sqs, dlq, event bus rule)
const lifeScoreEventsConstruct = new LifeScoreEventsConstruct(
  eventStack,
  sharedConstruct.rudderEventsBus
);

// Personalize API
const personalizeStack = new PersonalizeStack(
  backend.createStack('personalize'),
  'PersonalizeStack',
  backend.storage.resources.bucket,
  ssmParamResolver
);

personalizeStack.node.addDependency(eventsConstruct);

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
  eventsConstruct.dynamoStreamEntityDlq
);
configureEventTrackerEntityInteractions(
  backend,
  personalizeStack.eventTracker,
  eventsConstruct
);
configureLifeScoreHandler(
  backend,
  lifeScoreEventsConstruct,
  personalizeStack.datasetUserLifescores.attrDatasetArn
);

addBaselineTags(
  backend.copyDatasetsFromBucket.resources.lambda,
  backend.dynamoStreamEntityPutItem.resources.lambda,
  backend.eventTrackerEntityInteractions.resources.lambda,
  backend.lifeScoreHandler.resources.lambda,
  backend.recommenderCreator.resources.lambda
);
