// Query to list dashboard streak by last active date
import { Logger } from '@aws-lambda-powertools/logger';
import { GraphQLResult } from 'aws-amplify/api';
import { Schema } from '../../data/resource';
import { appsyncClient } from '../utils/appsync-client';
import {
  DashboardStreakSelectedSet,
  GrowthCoinTransactionSelectedSet,
  LeaderboardSelectedSet,
  UserProfileSelectedSet
} from './types';
import { createPaddedSortKey } from './utils/create-sort-key';

export const listGrowthCoinTransactionsQuery = /* GraphQL */ `
  query ListGrowthCoinTransactions(
    $owner: String!
    $createdAt: ModelStringKeyConditionInput
    $sortDirection: ModelSortDirection
    $limit: Int
  ) {
    listGrowthCoinTransactions: listGrowthCoinTransactionByOwnerAndCreatedAt(
      owner: $owner
      sortDirection: $sortDirection
      limit: $limit
      createdAt: $createdAt
    ) {
      items {
        id
        owner
        createdAt
        coinsAdded
        endBalance
        startBalance
      }
    }
  }
`;

export const listDashboardStreakQuery = /* GraphQL */ `
  query ListDashboardStreak(
    $owner: String!
    $lastActiveDate: ModelStringKeyConditionInput
    $sortDirection: ModelSortDirection
    $limit: Int
  ) {
    listDashboardStreak: listDashboardStreakByOwnerAndLastActiveDate(
      owner: $owner
      lastActiveDate: $lastActiveDate
      sortDirection: $sortDirection
      limit: $limit
    ) {
      items {
        id
        count
        lastActiveDate
        owner
        startDate
        createdAt
        updatedAt
      }
    }
  }
`;

// Query to create dashboard streak
// Added all fields in mutation return for subscription to work properly
export const createDashboardStreakMutation = /* GraphQL */ `
  mutation CreateDashboardStreak($input: CreateDashboardStreakInput!) {
    createDashboardStreak(input: $input) {
      id
      count
      lastActiveDate
      owner
      startDate
      createdAt
      updatedAt
    }
  }
`;

// Query to update dashboard streak
// Added all fields in mutation return for subscription to work properly
export const updateDashboardStreakMutation = /* GraphQL */ `
  mutation UpdateDashboardStreak($input: UpdateDashboardStreakInput!) {
    updateDashboardStreak(input: $input) {
      id
      count
      lastActiveDate
      owner
      startDate
      createdAt
      updatedAt
    }
  }
`;

// Query to get leaderboard by month
export const getLeaderboardQuery = /* GraphQL */ `
  query GetLeaderboard($owner: String!, $month: String!) {
    getLeaderboard(owner: $owner, month: $month) {
      owner
      month
      totalStreaksCount
      highestStreakCount
      totalCoinsCount
      totalReferralsCount
      totalLeadsCount
      ranking
      userProfileId
      dashboardStreaks {
        items {
          dashboardStreak {
            id
            startDate
            lastActiveDate
            count
            owner
          }
        }
      }
      createdAt
      updatedAt
    }
  }
`;

// Query to create leaderboard
// Added all fields in mutation return for subscription to work properly
export const createLeaderboardMutation = /* GraphQL */ `
  mutation CreateLeaderboard($input: CreateLeaderboardInput!) {
    createLeaderboard(input: $input) {
      owner
      month
      totalStreaksCount
      highestStreakCount
      totalCoinsCount
      totalReferralsCount
      totalLeadsCount
      ranking
      userProfileId
      createdAt
      updatedAt
    }
  }
`;

// Query to create leaderboard dashboard streak relationship
export const createLeaderboardDashboardStreakMutation = /* GraphQL */ `
  mutation CreateLeaderboardDashboardStreak(
    $input: CreateLeaderboardDashboardStreakInput!
  ) {
    createLeaderboardDashboardStreak(input: $input) {
      id
    }
  }
`;

// Query to update leaderboard
// Added all fields in mutation return for subscription to work properly
export const updateLeaderboardMutation = /* GraphQL */ `
  mutation UpdateLeaderboard($input: UpdateLeaderboardInput!) {
    updateLeaderboard(input: $input) {
      owner
      month
      totalStreaksCount
      highestStreakCount
      totalCoinsCount
      totalReferralsCount
      totalLeadsCount
      ranking
      userProfileId
      createdAt
      updatedAt
    }
  }
`;

// Query to get user profile
export const getUserProfileQuery = /* GraphQL */ `
  query getUserProfile($owner: String!) {
    getUserProfile(owner: $owner) {
      totalCoinsCount
    }
  }
`;

// Query to update user profile
// Added all fields in mutation return for subscription to work properly
export const updateUserProfileMutation = /* GraphQL */ `
  mutation updateUserProfile($input: UpdateUserProfileInput!) {
    updateUserProfile(input: $input) {
      owner
      displayName
      bio
      totalCoinsCount
      profileImage {
        height
        url
        cdnId
        width
      }
      cover {
        height
        url
        width
        cdnId
      }
      publicProfileId
      badges {
        chpc
        growthday
        ultra
      }
      attributes {
        intents
        surveyCustCategory
        surveyInterests
      }
      socialMediaLinks {
        x
        linkedin
        facebook
        instagram
        website
      }
    }
  }
`;

/**
 * Retrieves the first growth coin transaction of a given month
 *
 * @param owner - The ID of the user.
 * @param startOfMonth - The date which is start of the month.
 * @param logger - An instance of Logger used to log debug information.
 * @returns The latest active dashboard streak, or undefined if none is found.
 * @throws Error if the GraphQL query fails.
 */
export async function getGrowthCoinTransaction(
  owner: string,
  startOfMonth: string,
  logger: Logger
) {
  const listResult = (await appsyncClient.graphql({
    query: listGrowthCoinTransactionsQuery,
    variables: {
      owner,
      limit: 1,
      sortDirection: 'ASC',
      createdAt: { ge: startOfMonth }
    }
  })) as GraphQLResult<{
    listGrowthCoinTransactions?: { items?: GrowthCoinTransactionSelectedSet[] };
  }>;

  if (listResult?.errors?.length) {
    throw new Error(
      `Failed to fetch growth coins: ${JSON.stringify(listResult.errors)}`
    );
  }

  logger.debug('Fetched growth coins transactions', {
    growthCoinTransaction:
      listResult.data?.listGrowthCoinTransactions?.items?.[0]
  });

  return listResult.data?.listGrowthCoinTransactions?.items?.[0];
}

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
    createDashboardStreak?: DashboardStreakSelectedSet;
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
    updateDashboardStreak?: DashboardStreakSelectedSet;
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
  input: Omit<
    Schema['Leaderboard']['createType'],
    'highestStreakCountAndTotalCoinsCount'
  >,
  logger: Logger
) {
  const createResult = (await appsyncClient.graphql({
    query: createLeaderboardMutation,
    variables: {
      input: {
        ...input,
        highestStreakCountAndTotalCoinsCount: createPaddedSortKey(
          input.highestStreakCount ?? 0,
          input.totalCoinsCount ?? 0
        )
      }
    }
  })) as GraphQLResult<{
    createLeaderboard?: LeaderboardSelectedSet;
  }>;

  if (createResult?.errors?.length) {
    throw new Error(
      `Failed to create leaderboard: ${JSON.stringify(createResult.errors)}`
    );
  }

  logger.debug('Created leaderboard successfully', {
    leaderboard: createResult.data?.createLeaderboard,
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
    variables: {
      input: {
        ...input,
        highestStreakCountAndTotalCoinsCount: createPaddedSortKey(
          input.highestStreakCount ?? 0,
          input.totalCoinsCount ?? 0
        )
      }
    }
  })) as GraphQLResult<{
    updateLeaderboard?: LeaderboardSelectedSet;
  }>;

  if (updateResult?.errors?.length) {
    throw new Error(
      `Failed to update leaderboard: ${JSON.stringify(updateResult.errors)}`
    );
  }

  logger.debug('Updated leaderboard successfully', {
    leaderboard: updateResult.data?.updateLeaderboard,
    input
  });
}

/**
 * Retrieves the user profile with current total coins.
 *
 * @param owner - The ID of the user.
 * @param logger - An instance of Logger used to log debug information.
 * @returns The latest active leaderboard, or undefined if none is found.
 * @throws Error if the GraphQL query fails.
 */
export async function getUserProfile(owner: string, logger: Logger) {
  const getResult = (await appsyncClient.graphql({
    query: getUserProfileQuery,
    variables: {
      owner
    }
  })) as GraphQLResult<{
    getUserProfile?: UserProfileSelectedSet;
  }>;

  if (getResult?.errors?.length) {
    throw new Error(
      `Failed to fetch current user profile: ${JSON.stringify(
        getResult.errors
      )}`
    );
  }

  logger.debug('Fetched user profile', {
    leaderboard: getResult.data?.getUserProfile
  });

  return getResult.data?.getUserProfile;
}

/**
 * Updates an user profile.
 *
 * @param input - The data needed to update the user profile.
 * @param logger - An instance of Logger used to log debug information.
 * @throws Error if the GraphQL mutation fails.
 */
export async function updateUserProfile(
  input: Schema['UserProfile']['updateType'],
  logger: Logger
) {
  const updateResult = (await appsyncClient.graphql({
    query: updateUserProfileMutation,
    variables: { input }
  })) as GraphQLResult<{
    updateUserProfile?: { owner: string };
  }>;

  if (updateResult?.errors?.length) {
    throw new Error(
      `Failed to update user profile: ${JSON.stringify(updateResult.errors)}`
    );
  }

  logger.debug('Updated user profile successfully', {
    userProfile: updateResult.data?.updateUserProfile?.owner,
    input
  });
}
