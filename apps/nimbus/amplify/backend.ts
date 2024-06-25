import { defineBackend } from '@aws-amplify/backend';
import { overrideAuthResources } from './auth/overrides';
import { auth } from './auth/resource';
import { data } from './data/resource';
import { overridePreSignUpResource } from './functions/auth/pre-signup/overrides';
import { preSignUp } from './functions/auth/pre-signup/resource';
import { overrideUserMigrationResource } from './functions/auth/user-migration/overrides';
import { userMigration } from './functions/auth/user-migration/resource';
import { overrideSqsHandlerResource } from './strapi-data-sync/functions/sqs/overrides';
import { dataSyncSqsHandler } from './strapi-data-sync/functions/sqs/resource';
import { StrapiDataSync } from './strapi-data-sync/resource';
import { createOpenSearchResources } from './createOpenSearchResources';
import { createSocialProofStreamingResources } from './functions/dynamodb/social-proof/create-social-proof-streaming-resources';
import { storage } from './storage/resource';

/**
 * @see https://docs.amplify.aws/react/build-a-backend/ to add storage, functions, and more
 */
const backend = defineBackend({
  auth,
  data,
  dataSyncSqsHandler,
  preSignUp,
  storage,
  userMigration
});

export type Backend = typeof backend;

overrideAuthResources(backend.auth.resources.cfnResources);
overridePreSignUpResource(backend.preSignUp.resources.lambda);
overrideUserMigrationResource(backend.userMigration.resources.lambda);

const strapiDataSync = new StrapiDataSync(
  backend.createStack('StrapiDataSyncStack'),
  'StrapiDataSync'
);

overrideSqsHandlerResource(
  backend.dataSyncSqsHandler.resources.lambda,
  strapiDataSync.sqsQueue
);

// Create lambdas needed for updating social proof for entities
// Flow is async and social proof is updated by lambdas triggered by
// Dynamodb event for like/comment/share. Lambda needs the dynamodb resource
// to exist before creation and hence is created later via CDK
createSocialProofStreamingResources(backend);
createOpenSearchResources(backend);
