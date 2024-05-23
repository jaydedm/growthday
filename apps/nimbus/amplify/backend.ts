import { defineBackend } from "@aws-amplify/backend";
import { overrideAuthResources } from "./auth/overrides";
import { auth } from "./auth/resource";
import { data } from "./data/resource";
import { searchEntitiesHandler } from "./functions/resolvers/search-entities/resource";
import { dataSyncSqsHandler } from "./strapi-data-sync/functions/sqs/resource";
import { StrapiDataSync } from "./strapi-data-sync/resource";
import * as lambdaEventSources from "aws-cdk-lib/aws-lambda-event-sources";
import { storage } from "./storage/resource";
import { createOpenSearchResources } from "./createOpenSearchResources";
import * as iam from "aws-cdk-lib/aws-iam";

/**
 * @see https://docs.amplify.aws/react/build-a-backend/ to add storage, functions, and more
 */
const backend = defineBackend({
  auth,
  data,
  dataSyncSqsHandler,
  storage,
  searchEntitiesHandler,
});

overrideAuthResources(backend.auth.resources.cfnResources);

const strapiDataSync = new StrapiDataSync(
  backend.createStack("StrapiDataSyncStack"),
  "StrapiDataSync",
);

backend.dataSyncSqsHandler.resources.lambda.addEventSource(
  new lambdaEventSources.SqsEventSource(strapiDataSync.sqsQueue, {
    batchSize: 1,
  }),
);

backend.searchEntitiesHandler.resources.lambda.addToRolePolicy(
  new iam.PolicyStatement({
    actions: [
      "ssm:GetParameterHistory",
      "ssm:GetParametersByPath",
      "ssm:GetParameters",
      "ssm:GetParameter",
      "ssm:DescribeParameters",
      "aoss:*",
    ],
    resources: ["*"],
  }),
);

const principals = [
  backend.searchEntitiesHandler.resources.lambda.role?.roleArn ?? "",
];

createOpenSearchResources(backend, { principals });
