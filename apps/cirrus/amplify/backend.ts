import { defineBackend } from '@aws-amplify/backend';
import { storage } from './storage/resource';
import { addPersonalizePolicy } from './storage/policy';
import {
  copyDatasetsFromBucket,
  configureCopyDatasetsFromBucket
} from './functions/datasets/copy-from-bucket/resource';
import { PersonalizeApi } from './personalize/resource';
import { PERSONALIZE_DATASETS_BUCKET } from './constants';
import {
  configureRecommenderEntityTopPicks,
  recommenderEntityTopPicks
} from './functions/recommender/resource';
import {
  configureDynamoStreamEntityPutItem,
  dynamoStreamEntityPutItem
} from './functions/dynamodb/entity-put-item/resource';
import { SsmParameterResolver } from './utils/parameter-store';
import { EventResources } from './events/resource';
import {
  configureDynamoStreamUserLifescoreSync,
  dynamoStreamUserLifescoreSync
} from './functions/dynamodb/user-life-score-sync/resource';

/**
 * @see https://docs.amplify.aws/react/build-a-backend/ to add storage, functions, and more
 */
const backend = defineBackend({
  storage,

  // Lambdas
  copyDatasetsFromBucket,
  dynamoStreamEntityPutItem,
  dynamoStreamUserLifescoreSync,
  recommenderEntityTopPicks
});

export type Backend = typeof backend;

// SSM custom parameter resolver
const ssmParamResolver = new SsmParameterResolver(backend);

// Define access
addPersonalizePolicy(backend);

// Configure dataset lambda
configureCopyDatasetsFromBucket(backend);

// Event bus and interactions SQS
new EventResources(
  backend.createStack('EventResourcesStack'),
  'EventResources'
);

// Personalize API
const personalizeApi = new PersonalizeApi(
  backend.createStack('PersonalizeApiStack'),
  'PersonalizeApi',
  PERSONALIZE_DATASETS_BUCKET
);

// Configure recommender lambda
configureRecommenderEntityTopPicks(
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
