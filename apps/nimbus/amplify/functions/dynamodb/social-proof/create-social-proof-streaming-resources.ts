import type { Backend } from "../../../backend";
import { SocialProofLikesCountHandler } from "./like-count/resource";
import * as lambdaEventSources from "aws-cdk-lib/aws-lambda-event-sources";
import * as lambda from "aws-cdk-lib/aws-lambda";
import url from "node:url";

/**
 * Function to create lambdas to update social proof asynchronously
 * and attach to dynamoDb as event source for the trigger
 * @param backend - amplify backend for the application
 */
export function createSocialProofStreamingResources(backend: Backend) {
  // Table for events to trigger social proof like update handler
  const entityLikeTable = backend.data.resources.tables["EntityLike"];
  // Name of the stack of resources
  const stackId = "UpdateSocialProof";
  // Id for the handler stack
  const likesCountUpdaterId = "LikesCountUpdateHandler";

  const updateSocialProofLikesHandler = new SocialProofLikesCountHandler(
    backend.createStack(stackId),
    likesCountUpdaterId,
    {
      sourceTable: entityLikeTable,
      graphqlUrl: backend.data.graphqlUrl,
      handlerUrl: url.fileURLToPath(
        new URL("like-count/handler.ts", import.meta.url)
      ),
      graphqlApi: backend.data.resources.graphqlApi
    }
  );

  // Attach the entity like table as trigger source for the lambda
  updateSocialProofLikesHandler.handler.addEventSource(
    new lambdaEventSources.DynamoEventSource(entityLikeTable, {
      startingPosition: lambda.StartingPosition.TRIM_HORIZON,
      batchSize: 5,
      bisectBatchOnError: true,
      retryAttempts: 10
    })
  );
}
