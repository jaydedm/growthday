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
  // Table for events to trigger social proof entity like update handler
  const entityLikeTable = backend.data.resources.tables['EntityLike'];
  // Table for events to trigger social proof comment like update handler
  const commentLikeTable = backend.data.resources.tables['CommentLike'];
  // Table for events to trigger social proof comment update handler
  const commentTable = backend.data.resources.tables['Comment'];
  // Table for events to trigger social proof viewer count update handler
  const activeViewSessionTable =
    backend.data.resources.tables['ActiveViewSession'];

  // Name of the stack of resources
  const stack = backend.createStack('UpdateSocialProof');

  // Lambda resource to update social proof likes count
  const socialProofEntityLikesHandler = new SocialProofHandler(
    stack,
    'EntityLikesCountUpdateHandler',
    {
      sourceTable: entityLikeTable,
      graphqlUrl: backend.data.graphqlUrl,
      handlerUrl: url.fileURLToPath(
        new URL('entity-like-count/handler.ts', import.meta.url)
      ),
      graphqlApi: backend.data.resources.graphqlApi
    }
  );

  const socialProofCommentLikesHandler = new SocialProofHandler(
    stack,
    'CommentLikesCountUpdateHandler',
    {
      sourceTable: entityLikeTable,
      graphqlUrl: backend.data.graphqlUrl,
      handlerUrl: url.fileURLToPath(
        new URL('comment-like-count/handler.ts', import.meta.url)
      ),
      graphqlApi: backend.data.resources.graphqlApi
    }
  );

  // Lambda resource to update social proof comments count
  const socialProofCommentsHandlerHandler = new SocialProofHandler(
    stack,
    'CommentsCountUpdateHandler',
    {
      sourceTable: commentTable,
      graphqlUrl: backend.data.graphqlUrl,
      handlerUrl: url.fileURLToPath(
        new URL('comment-count/handler.ts', import.meta.url)
      ),
      graphqlApi: backend.data.resources.graphqlApi
    }
  );

  // Lambda resource to update viewer counts
  const socialProofViewerCountHandlerHandler = new SocialProofHandler(
    stack,
    'ActiveViewSessionCountUpdateHandler',
    {
      sourceTable: activeViewSessionTable,
      graphqlUrl: backend.data.graphqlUrl,
      handlerUrl: url.fileURLToPath(
        new URL('viewer-count/handler.ts', import.meta.url)
      ),
      graphqlApi: backend.data.resources.graphqlApi
    }
  );

  // Attach the entity like table as trigger source for the entity like lambda
  socialProofEntityLikesHandler.handler.addEventSource(
    new lambdaEventSources.DynamoEventSource(entityLikeTable, {
      startingPosition: lambda.StartingPosition.LATEST,
      batchSize: 5,
      bisectBatchOnError: true,
      retryAttempts: 10
    })
  );

  // Attach the comment like table as trigger source for the comment like lambda
  socialProofCommentLikesHandler.handler.addEventSource(
    new lambdaEventSources.DynamoEventSource(commentLikeTable, {
      startingPosition: lambda.StartingPosition.LATEST,
      batchSize: 5,
      bisectBatchOnError: true,
      retryAttempts: 10
    })
  );

  // Attach the comments table as trigger source for the comment replies and entity comment lambda
  socialProofCommentsHandlerHandler.handler.addEventSource(
    new lambdaEventSources.DynamoEventSource(commentTable, {
      startingPosition: lambda.StartingPosition.LATEST,
      batchSize: 5,
      bisectBatchOnError: true,
      retryAttempts: 10
    })
  );

  // Attach the Active View Session table as trigger source for the view count lambda
  socialProofViewerCountHandlerHandler.handler.addEventSource(
    new lambdaEventSources.DynamoEventSource(activeViewSessionTable, {
      startingPosition: lambda.StartingPosition.LATEST,
      batchSize: 5,
      bisectBatchOnError: true,
      retryAttempts: 10
    })
  );
}
