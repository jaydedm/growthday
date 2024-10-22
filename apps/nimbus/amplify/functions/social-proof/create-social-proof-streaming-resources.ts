import type { Backend } from '../../backend';
import { ViewSessionWatchdogHandler } from './view-sessions/create-view-session-watchdog';
import { SocialProofHandler } from './resource';
import * as lambdaEventSources from 'aws-cdk-lib/aws-lambda-event-sources';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as cdk from 'aws-cdk-lib';
import * as url from 'node:url';
import { ITable } from 'aws-cdk-lib/aws-dynamodb';
import { IGraphqlApi } from 'aws-cdk-lib/aws-appsync';

/**
 * Function to create lambdas to update social proof asynchronously
 * and attach them to DynamoDB tables as event sources for triggering updates.
 * @param backend - Amplify backend for the application
 * @returns An object containing references to the created Lambda functions
 */
export function createSocialProofStreamingResources(backend: Backend) {
  const { tables, graphqlApi } = backend.data.resources;
  const { graphqlUrl } = backend.data;

  const stack = backend.createStack('UpdateSocialProof');
  stack.tags.setTag('billing', 'GrowthDay 3.0');
  const entityLikeHandler = createSocialProofHandler(
    stack,
    'EntityLikesCountUpdateHandler',
    'entity-like-count-handler.ts',
    tables['EntityLike'],
    graphqlUrl,
    graphqlApi
  );

  const commentLikeHandler = createSocialProofHandler(
    stack,
    'CommentLikesCountUpdateHandler',
    'comment-like-count-handler.ts',
    tables['CommentLike'],
    graphqlUrl,
    graphqlApi
  );

  const commentHandler = createSocialProofHandler(
    stack,
    'CommentsCountUpdateHandler',
    'comment-count-handler.ts',
    tables['Comment'],
    graphqlUrl,
    graphqlApi
  );

  const viewSessionWatchdogHandler = new ViewSessionWatchdogHandler(
    stack,
    'ViewSessionWatchdogHandler',
    graphqlUrl,
    graphqlApi
  );

  const viewerCountHandler = createSocialProofHandler(
    stack,
    'ActiveViewSessionCountUpdateHandler',
    'viewer-count-handler.ts',
    tables['ActiveViewSession'],
    graphqlUrl,
    graphqlApi,
    {
      SCHEDULER_NAME: viewSessionWatchdogHandler.paramStore.stringValue
    }
  );

  viewerCountHandler.handler.role?.addToPrincipalPolicy(
    new iam.PolicyStatement({
      actions: ['events:DescribeRule', 'events:PutRule', 'events:PutTargets'],
      resources: [viewSessionWatchdogHandler.rule.ruleArn]
    })
  );

  const challengeJoinCountHandler = createSocialProofHandler(
    stack,
    'ChallengeJoinCountUpdateHandler',
    'challenge-join-count-handler.ts',
    tables['ChallengeProgress'],
    graphqlUrl,
    graphqlApi
  );

  // const eventRSVPCountHandler = createSocialProofHandler(
  //   stack,
  //   'EventRSVPCountHandler',
  //   'event-rsvp-count-handler.ts',
  //   tables['EventRSVP'],
  //   graphqlUrl,
  //   graphqlApi
  // );

  return {
    entityLikeHandler,
    commentLikeHandler,
    commentHandler,
    viewerCountHandler,
    viewSessionWatchdogHandler,
    challengeJoinCountHandler,
    // eventRSVPCountHandler
  };
}

/**
 * Helper function to create a SocialProofHandler with the specified parameters.
 * @param stack - The CDK stack to add resources to
 * @param handlerName - Name of the handler
 * @param handlerFileName - File name of the handler
 * @param sourceTable - The DynamoDB table that triggers the handler
 * @param graphqlUrl - The URL for the GraphQL API
 * @param graphqlApi - The GraphQL API resource
 * @returns The created SocialProofHandler instance
 */
function createSocialProofHandler(
  stack: cdk.Stack,
  handlerName: string,
  handlerFileName: string,
  sourceTable: ITable,
  graphqlUrl: string,
  graphqlApi: IGraphqlApi,
  environmentVars: { [key: string]: string } = {}
): SocialProofHandler {
  const handler = new SocialProofHandler(stack, handlerName, {
    sourceTable,
    graphqlUrl,
    handlerUrl: url.fileURLToPath(new URL(handlerFileName, import.meta.url)),
    graphqlApi,
    environmentVars
  });
  addDynamoEventSource(handler, sourceTable);
  return handler;
}

/**
 * Helper function to add a DynamoDB event source to a Lambda handler.
 * @param handler - The Lambda handler to attach the event source to
 * @param table - The DynamoDB table that triggers the event
 */
function addDynamoEventSource(handler: SocialProofHandler, table: ITable) {
  handler.handler.addEventSource(
    new lambdaEventSources.DynamoEventSource(table, {
      startingPosition: lambda.StartingPosition.LATEST,
      batchSize: 5,
      bisectBatchOnError: true,
      retryAttempts: 10
    })
  );
}
