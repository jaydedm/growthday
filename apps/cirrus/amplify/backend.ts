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

/**
 * @see https://docs.amplify.aws/react/build-a-backend/ to add storage, functions, and more
 */
const backend = defineBackend({
  storage,

  // Lambdas
  copyDatasetsFromBucket,
  recommenderEntityTopPicks
});

export type Backend = typeof backend;

// Define access
addPersonalizePolicy(backend);

// Configure dataset lambda
configureCopyDatasetsFromBucket(backend);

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
