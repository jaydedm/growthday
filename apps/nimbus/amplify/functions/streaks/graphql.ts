// Query to list dashboard streak by last active date
import { Logger } from '@aws-lambda-powertools/logger';
import { GraphQLResult } from 'aws-amplify/api';
import { Schema } from '../../data/resource';
import { appsyncClient } from '../utils/appsync-client';
import { DashboardStreakSelectedSet, LeaderboardSelectedSet } from './types';

export const listDashboardStreakQuery = `
  query ListDashboardStreak($owner: String!, $lastActiveDate: ModelStringKeyConditionInput, $sortDirection: ModelSortDirection, $limit: Int) {
    listDashboardStreak: listDashboardStreakByOwnerAndLastActiveDate(owner: $owner, lastActiveDate: $lastActiveDate, sortDirection: $sortDirection, limit: $limit) {
      items {
        id
        count
        lastActiveDate
        owner
        startDate
      }
    }
  }
`;

// Query to create dashboard streak
// Added all fields in mutation return for subscription to work properly
export const createDashboardStreakMutation = `
  mutation CreateDashboardStreak($input: CreateDashboardStreakInput!) {
    createDashboardStreak(input: $input) {
      id
      count
      lastActiveDate
      owner
      startDate
    }
  }
`;

// Query to update dashboard streak
// Added all fields in mutation return for subscription to work properly
export const updateDashboardStreakMutation = `
  mutation UpdateDashboardStreak($input: UpdateDashboardStreakInput!) {
    updateDashboardStreak(input: $input) {
      id
      count
      lastActiveDate
      owner
      startDate
    }
  }
`;

// Query to get leaderboard by month
export const getLeaderboardQuery = `
  query GetLeaderboard($owner: String!, $month: String!) {
    getLeaderboard(owner: $owner, month: $month) {
      owner
      month
      totalStreaksCount
      highestStreakCount
      totalCoinsCount
      ranking
      userProfileId
      dashboardStreaks {
        dashboardStreak {
          id
          startDate
          lastActiveDate
          count
          owner
        }
      }
    }
  }
`;

// Query to create leaderboard
// Added all fields in mutation return for subscription to work properly
export const createLeaderboardMutation = `
  mutation CreateLeaderboard($input: CreateLeaderboardInput!) {
    createLeaderboard(input: $input) {
      owner
      month
      totalStreaksCount
      highestStreakCount
      totalCoinsCount
      ranking
      userProfileId
    }
  }
`;

// Query to create leaderboard dashboard streak relationship
export const createLeaderboardDashboardStreakMutation = `
  mutation CreateLeaderboardDashboardStreak($input: LeaderboardDashboardStreakInput!) {
    createLeaderboardDashboardStreak(input: $input) {
      id
    }
  }
`;

// Query to update leaderboard
// Added all fields in mutation return for subscription to work properly
export const updateLeaderboardMutation = `
  mutation UpdateLeaderboard($input: UpdateLeaderboardInput!) {
    updateLeaderboard(input: $input) {
      owner
      month
      totalStreaksCount
      highestStreakCount
      totalCoinsCount
      ranking
      userProfileId
    }
  }
`;

/**
 * Retrieves the latest active dashboard streak for a user by the last active date.
 *
 * @param owner - The ID of the user.
 * @param yesterdayDate - The date to compare for the last active streak.
 * @param logger - An instance of Logger used to log debug information.
 * @returns The latest active dashboard streak, or undefined if none is found.
 * @throws Error if the GraphQL query fails.
 */
export async function getActiveDashboardStreak(
  owner: string,
  yesterdayDate: string,
  logger: Logger
) {
  const listResult = (await appsyncClient.graphql({
    query: listDashboardStreakQuery,
    variables: {
      owner,
      limit: 1,
      sortDirection: 'DESC',
      lastActiveDate: { ge: yesterdayDate }
    }
  })) as GraphQLResult<{
    listDashboardStreak?: { items?: DashboardStreakSelectedSet[] };
  }>;

  if (listResult?.errors?.length) {
    throw new Error(
      `Failed to fetch active dashboard streak: ${JSON.stringify(
        listResult.errors
      )}`
    );
  }

  logger.debug('Fetched active dashboard streak', {
    streak: listResult.data?.listDashboardStreak?.items?.[0]
  });

  return listResult.data?.listDashboardStreak?.items?.[0];
}

/**
 * Creates a new dashboard streak for the given user.
 *
 * @param input - The data needed to create the dashboard streak.
 * @param logger - An instance of Logger used to log debug information.
 * @throws Error if the GraphQL mutation fails.
 */
export async function createDashboardStreak(
  input: Schema['DashboardStreak']['createType'],
  logger: Logger
) {
  const createResult = (await appsyncClient.graphql({
    query: createDashboardStreakMutation,
    variables: { input }
  })) as GraphQLResult<{
    createDashboardStreak?: { id: string };
  }>;

  if (createResult?.errors?.length) {
    throw new Error(
      `Failed to create dashboard streak: ${JSON.stringify(
        createResult.errors
      )}`
    );
  }

  logger.debug('Created dashboard streak successfully', {
    streakID: createResult.data?.createDashboardStreak?.id
  });
}

/**
 * Updates an existing dashboard streak by the given ID.
 *
 * @param input - The data needed to update the dashboard streak.
 * @param logger - An instance of Logger used to log debug information.
 * @throws Error if the GraphQL mutation fails.
 */
export async function updateDashboardStreak(
  input: Schema['DashboardStreak']['updateType'],
  logger: Logger
) {
  const updateResult = (await appsyncClient.graphql({
    query: updateDashboardStreakMutation,
    variables: { input }
  })) as GraphQLResult<{
    updateDashboardStreak?: { id: string };
  }>;

  if (updateResult?.errors?.length) {
    throw new Error(
      `Failed to update dashboard streak: ${JSON.stringify(
        updateResult.errors
      )}`
    );
  }

  logger.debug('Updated dashboard streak successfully', {
    streakID: updateResult.data?.updateDashboardStreak?.id
  });
}

/**
 * Retrieves the latest active leaderboard for a user by the last active date.
 *
 * @param owner - The ID of the user.
 * @param month - The month to query the leaderboard for.
 * @param logger - An instance of Logger used to log debug information.
 * @returns The latest active leaderboard, or undefined if none is found.
 * @throws Error if the GraphQL query fails.
 */
export async function getCurrentMonthLeaderboard(
  owner: string,
  month: string,
  logger: Logger
) {
  const getResult = (await appsyncClient.graphql({
    query: getLeaderboardQuery,
    variables: {
      owner,
      month
    }
  })) as GraphQLResult<{
    getLeaderboard?: LeaderboardSelectedSet;
  }>;

  if (getResult?.errors?.length) {
    throw new Error(
      `Failed to fetch current month leaderboard: ${JSON.stringify(
        getResult.errors
      )}`
    );
  }

  logger.debug('Fetched current month leaderboard', {
    leaderboard: getResult.data?.getLeaderboard
  });

  return getResult.data?.getLeaderboard;
}

/**
 * Creates a new leaderboard for the given user.
 *
 * @param input - The data needed to create the leaderboard.
 * @param logger - An instance of Logger used to log debug information.
 * @throws Error if the GraphQL mutation fails.
 */
export async function createLeaderboard(
  input: Schema['Leaderboard']['createType'],
  logger: Logger
) {
  const createResult = (await appsyncClient.graphql({
    query: createLeaderboardMutation,
    variables: { input }
  })) as GraphQLResult<{
    createLeaderboard?: { id: string };
  }>;

  if (createResult?.errors?.length) {
    throw new Error(
      `Failed to create leaderboard: ${JSON.stringify(createResult.errors)}`
    );
  }

  logger.debug('Created leaderboard successfully', {
    leaderboardID: createResult.data?.createLeaderboard?.id,
    input
  });
}

/**
 * Creates a new leaderboard streak for the given user.
 *
 * @param input - The data needed to create the leaderboard dashboard streak.
 * @param logger - An instance of Logger used to log debug information.
 * @throws Error if the GraphQL mutation fails.
 */
export async function createLeaderboardDashboardStreak(
  input: Schema['LeaderboardDashboardStreak']['createType'],
  logger: Logger
) {
  const createResult = (await appsyncClient.graphql({
    query: createLeaderboardDashboardStreakMutation,
    variables: { input }
  })) as GraphQLResult<{
    createLeaderboardDashboardStreak?: { id: string };
  }>;

  if (createResult?.errors?.length) {
    throw new Error(
      `Failed to create leaderboard dashboard streak: ${JSON.stringify(
        createResult.errors
      )}`
    );
  }

  logger.debug('Created leaderboard dashboard streak successfully', {
    streakID: createResult.data?.createLeaderboardDashboardStreak?.id,
    input
  });
}

/**
 * Updates an existing leaderboard.
 *
 * @param input - The data needed to update the leaderboard.
 * @param logger - An instance of Logger used to log debug information.
 * @throws Error if the GraphQL mutation fails.
 */
export async function updateLeaderboard(
  input: Schema['Leaderboard']['updateType'],
  logger: Logger
) {
  const updateResult = (await appsyncClient.graphql({
    query: updateLeaderboardMutation,
    variables: { input }
  })) as GraphQLResult<{
    updateLeaderboard?: { id: string };
  }>;

  if (updateResult?.errors?.length) {
    throw new Error(
      `Failed to update leaderboard: ${JSON.stringify(updateResult.errors)}`
    );
  }

  logger.debug('Updated leaderboard successfully', {
    leaderboardID: updateResult.data?.updateLeaderboard?.id,
    input
  });
}
