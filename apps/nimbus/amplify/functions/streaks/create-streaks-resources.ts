import * as lambdaEventSources from 'aws-cdk-lib/aws-lambda-event-sources';
import type { Backend } from '../../backend';
import {
  StreakHandlerResource,
  StreakHandlerResourceProps
} from './resource-handler';
import * as cdk from 'aws-cdk-lib';
import * as url from 'node:url';
import { LeaderboardEventResource } from './resource-sqs';

/**
 * Function to create lambdas to update streaks and leaderboard asynchronously
 * and attach them to DynamoDB tables as event sources for triggering updates.
 * @param backend - Amplify backend for the application
 * @returns An object containing references to the created Lambda functions
 */
export function createStreaksResources(backend: Backend) {
  const { tables, graphqlApi } = backend.data.resources;
  const { graphqlUrl } = backend.data;
  const { userPool } = backend.auth.resources;

  const stack = backend.createStack('StreaksStack');
  stack.tags.setTag('billing', 'GrowthDay 3.0');

  const dashboardStreakHandler = createStreakHandler(
    stack,
    'DashboardStreakHandler',
    'handlers/dashboard-streak-handler.ts',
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
    'handlers/leaderboard-streaks-handler.ts',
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
    'handlers/leaderboard-coins-handler.ts',
    {
      sourceTable: tables['GrowthCoinTransaction'],
      graphqlUrl,
      graphqlApi,
      allowedQueries: [
        'getLeaderboard',
        'listGrowthCoinTransactionByOwnerAndCreatedAt',
        'getUserProfile'
      ],
      allowedMutations: [
        'createLeaderboard',
        'updateLeaderboard',
        'updateUserProfile'
      ],
      environmentVars: {
        AUTH_USERPOOL_ID: userPool.userPoolId
      }
    }
  );

  const leaderboardReferralsHandler = createStreakHandler(
    stack,
    'LeaderboardReferralsHandler',
    'handlers/leaderboard-referrals-handler.ts',
    {
      graphqlUrl,
      graphqlApi,
      allowedQueries: ['getLeaderboard'],
      allowedMutations: ['createLeaderboard', 'updateLeaderboard'],
      environmentVars: {
        AUTH_USERPOOL_ID: userPool.userPoolId
      }
    }
  );

  const sqsResource = createSqsListener(stack);

  leaderboardReferralsHandler.handler.addEventSource(
    new lambdaEventSources.SqsEventSource(sqsResource.interactionsQueue)
  );

  // Grant Lambda function permissions to list user by email
  userPool.grant(leaderboardReferralsHandler.handler, 'cognito-idp:ListUsers');

  // Grant Lambda function permissions to get user
  userPool.grant(leaderboardCoinsHandler.handler, 'cognito-idp:AdminGetUser');

  return {
    dashboardStreakHandler,
    leaderboardStreaksHandler,
    leaderboardCoinsHandler,
    leaderboardReferralsHandler,
    sqsResource
  };
}

/**
 * Helper function to create a StreakHandler with the specified parameters.
 * @param stack - The CDK stack to add resources to
 * @param handlerName - Name of the handler
 * @param handlerFilePath - File path of the handler
 * @param props - The props for creating StreakHandlerResource
 * @returns The created SocialProofHandler instance
 */
function createStreakHandler(
  stack: cdk.Stack,
  handlerName: string,
  handlerFilePath: string,
  props: Omit<StreakHandlerResourceProps, 'handlerUrl'>
): StreakHandlerResource {
  return new StreakHandlerResource(stack, handlerName, {
    ...props,
    handlerUrl: url.fileURLToPath(new URL(handlerFilePath, import.meta.url))
  });
}

function createSqsListener(stack: cdk.Stack) {
  return new LeaderboardEventResource(stack, 'LeaderboardEventResource');
}
