import type { Backend } from '../../../backend';
import { SocialProofHandler } from './resource';
import * as lambdaEventSources from 'aws-cdk-lib/aws-lambda-event-sources';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import url from 'node:url';

/**
 * Function to create lambdas to update social proof asynchronously
 * and attach to dynamoDb as event source for the trigger
 * @param backend - amplify backend for the application
 */
export function createSocialProofStreamingResources(backend: Backend) {
  // Table for events to trigger social proof like update handler
  const entityLikeTable = backend.data.resources.tables['EntityLike'];
  // Table for events to trigger social proof like update handler
  const commentTable = backend.data.resources.tables['Comment'];

  // Name of the stack of resources
  const stack = backend.createStack('UpdateSocialProof');
  // Id for the likes count handler stack
  const likesCountUpdaterId = 'LikesCountUpdateHandler';
  // Id for the comments count handler stack
  const commentsCountUpdaterId = 'CommentsCountUpdateHandler';

  // Lambda resource to update social proof likes count
  const updateSocialProofLikesHandler = new SocialProofHandler(
    stack,
    likesCountUpdaterId,
    {
      sourceTable: entityLikeTable,
      graphqlUrl: backend.data.graphqlUrl,
      handlerUrl: url.fileURLToPath(
        new URL('like-count/handler.ts', import.meta.url)
      ),
      graphqlApi: backend.data.resources.graphqlApi
    }
  );

  // Lambda resource to update social proof comments count
  const updateSocialProofCommentsHandler = new SocialProofHandler(
    stack,
    commentsCountUpdaterId,
    {
      sourceTable: commentTable,
      graphqlUrl: backend.data.graphqlUrl,
      handlerUrl: url.fileURLToPath(
        new URL('comment-count/handler.ts', import.meta.url)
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

  // Attach the comments table as trigger source for the lambda
  updateSocialProofCommentsHandler.handler.addEventSource(
    new lambdaEventSources.DynamoEventSource(commentTable, {
      startingPosition: lambda.StartingPosition.TRIM_HORIZON,
      batchSize: 5,
      bisectBatchOnError: true,
      retryAttempts: 10
    })
  );
}
