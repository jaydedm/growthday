import type { Backend } from '../../backend';
import { StreakHandlerResource, StreakHandlerResourceProps } from './resource';
import * as lambdaEventSources from 'aws-cdk-lib/aws-lambda-event-sources';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as cdk from 'aws-cdk-lib';
import * as url from 'node:url';
import { ITable } from 'aws-cdk-lib/aws-dynamodb';

/**
 * Function to create lambdas to update streaks asynchronously
 * and attach them to DynamoDB tables as event sources for triggering updates.
 * @param backend - Amplify backend for the application
 * @returns An object containing references to the created Lambda functions
 */
export function createStreaksResources(backend: Backend) {
  const { tables, graphqlApi } = backend.data.resources;
  const { graphqlUrl } = backend.data;

  const stack = backend.createStack('StreaksStack');
  stack.tags.setTag('billing', 'GrowthDay 3.0');

  const dashboardStreakHandler = createStreakHandler(
    stack,
    'DashboardStreakHandler',
    'dashboard-streak-handler.ts',
    {
      sourceTable: tables['DashboardProgress'],
      graphqlUrl,
      graphqlApi,
      allowedQueries: ['listDashboardStreakByOwnerAndLastActiveDate'],
      allowedMutations: ['createDashboardStreak', 'updateDashboardStreak']
    }
  );

  const leaderboardStreaksHandler = createStreakHandler(
    stack,
    'LeaderboardStreaksHandler',
    'leaderboard-streaks-handler.ts',
    {
      sourceTable: tables['DashboardStreak'],
      graphqlUrl,
      graphqlApi,
      allowedQueries: ['getLeaderboard'],
      allowedMutations: [
        'createLeaderboard',
        'updateLeaderboard',
        'createLeaderboardDashboardStreak'
      ]
    }
  );

  const leaderboardCoinsHandler = createStreakHandler(
    stack,
    'LeaderboardCoinsHandler',
    'leaderboard-coins-handler.ts',
    {
      sourceTable: tables['GrowthCoinTransaction'],
      graphqlUrl,
      graphqlApi,
      allowedQueries: ['getLeaderboard', 'getUserProfile'],
      allowedMutations: [
        'createLeaderboard',
        'updateLeaderboard',
        'updateUserProfile'
      ]
    }
  );

  return {
    dashboardStreakHandler,
    leaderboardStreaksHandler,
    leaderboardCoinsHandler
  };
}

/**
 * Helper function to create a StreakHandler with the specified parameters.
 * @param stack - The CDK stack to add resources to
 * @param handlerName - Name of the handler
 * @param handlerFileName - File name of the handler
 * @param props - The props for creating StreakHandlerResource
 * @returns The created SocialProofHandler instance
 */
function createStreakHandler(
  stack: cdk.Stack,
  handlerName: string,
  handlerFileName: string,
  props: Omit<StreakHandlerResourceProps, 'handlerUrl'>
): StreakHandlerResource {
  const handler = new StreakHandlerResource(stack, handlerName, {
    ...props,
    handlerUrl: url.fileURLToPath(new URL(handlerFileName, import.meta.url))
  });
  addDynamoEventSource(handler, props.sourceTable);
  return handler;
}

/**
 * Helper function to add a DynamoDB event source to a Lambda handler.
 * @param handler - The Lambda handler to attach the event source to
 * @param table - The DynamoDB table that triggers the event
 */
function addDynamoEventSource(handler: StreakHandlerResource, table: ITable) {
  handler.handler.addEventSource(
    new lambdaEventSources.DynamoEventSource(table, {
      startingPosition: lambda.StartingPosition.LATEST,
      batchSize: 5,
      bisectBatchOnError: true,
      retryAttempts: 10
    })
  );
}
