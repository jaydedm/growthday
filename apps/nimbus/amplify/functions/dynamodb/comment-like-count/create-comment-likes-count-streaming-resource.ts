import { Backend } from '../../../backend';
import { CommentLikesCountHandler } from './resource';
import * as lambdaEventSources from 'aws-cdk-lib/aws-lambda-event-sources';
import * as lambda from 'aws-cdk-lib/aws-lambda';

/**
 * Function to create dynamodb streaming lambdas to update comment likes count
 * @param backend
 */
export function createCommentLikesCountStreamingResource(backend: Backend) {
  // Table for events to trigger social proof like update handler
  const commentLikeTable = backend.data.resources.tables['CommentLike'];

  // Name of the stack of resources
  const stack = backend.createStack('UpdateCommentLikesCount');
  // Id for the likes count handler stack
  const likesCountUpdaterId = 'CommentLikesCountHandler';

  const updateSocialProofLikesHandler = new CommentLikesCountHandler(
    stack,
    likesCountUpdaterId,
    {
      sourceTable: commentLikeTable,
      graphqlUrl: backend.data.graphqlUrl,
      graphqlApi: backend.data.resources.graphqlApi
    }
  );

  // Attach the entity like table as trigger source for the lambda
  updateSocialProofLikesHandler.handler.addEventSource(
    new lambdaEventSources.DynamoEventSource(commentLikeTable, {
      startingPosition: lambda.StartingPosition.TRIM_HORIZON,
      batchSize: 5,
      bisectBatchOnError: true,
      retryAttempts: 10
    })
  );
}
