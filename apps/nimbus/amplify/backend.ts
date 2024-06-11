import { defineBackend } from "@aws-amplify/backend";
import { overrideAuthResources } from "./auth/overrides";
import { auth } from "./auth/resource";
import { data } from "./data/resource";
import {
  dataSyncSqsHandler,
  overrideSqsHandlerResource,
} from "./strapi-data-sync/functions/sqs/resource";
import { StrapiDataSync } from "./strapi-data-sync/resource";
import { createOpenSearchResources } from "./createOpenSearchResources";

/**
 * @see https://docs.amplify.aws/react/build-a-backend/ to add storage, functions, and more
 */
const backend = defineBackend({
  auth,
  data,
  dataSyncSqsHandler,
});

export type Backend = typeof backend;

overrideAuthResources(backend.auth.resources.cfnResources);

const strapiDataSync = new StrapiDataSync(
  backend.createStack("StrapiDataSyncStack"),
  "StrapiDataSync",
);

overrideSqsHandlerResource(
  backend.dataSyncSqsHandler.resources.lambda,
  strapiDataSync.sqsQueue,
);

createOpenSearchResources(backend);
