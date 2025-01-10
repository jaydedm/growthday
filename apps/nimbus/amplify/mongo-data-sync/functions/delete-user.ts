// Delete the user from 3.0 and all their records.
// Prework for a built-in function to delete a user from 3.0 and all their records at the request of the user
import { env } from '$amplify/env/delete-user';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { GraphQLResult } from 'aws-amplify/api';
import { Context, Handler } from 'aws-lambda';
import { appsyncClient } from '../../functions/utils/appsync-client';
import { deleteUser } from '../../functions/utils/cognito';
import { getEnvVarBySuffix } from '../../utils/get-env-var-by-suffix';

const USER_POOL_ID = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');
const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';
const DATABASE_NAME = process.env.DATABASE_NAME || 'GrowthDay';
const DB_CONNECTION_URI = process.env.DB_CONNECTION_URI!;

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'delete-user'
});

/**
 * Migrates an existing user's replay notes from MongoDB to AppSync.
 */
export const handler: Handler<unknown, unknown> = async (
  event,
  context: Context
) => {
  logger.info('Received event', { event, context });

  const { cognitoUserId } = event as {
    cognitoUserId: string;
  };
  logger.info('Processing delete request for', { cognitoUserId });

  if (!cognitoUserId) {
    // Skip empty user
    logger.warn('User missing skipping invocatation');
    return {};
  }

  try {
    // Delete the user from Cognito
    await Promise.all([
      deleteUser({ userPoolId: USER_POOL_ID, username: cognitoUserId }),
      deleteUserProfile(cognitoUserId),
      deleteComments(cognitoUserId),
      deleteDailyLifescores(cognitoUserId),
      deleteMonthlyLifescores(cognitoUserId),
      deleteDashboardStreaks(cognitoUserId),
      deleteEntityLikes(cognitoUserId),
      deleteJournals(cognitoUserId),
      deleteLeaderboardDashboardStreaks(cognitoUserId),
      deleteNotes(cognitoUserId),
      deleteRecentlyPlayeds(cognitoUserId),
      deleteUserExternalIdentifiers(cognitoUserId),
      deleteEventRsvps(cognitoUserId)
    ]);

    return {};
  } catch (error) {
    logger.error('Error during deletion:', { error });
    throw error;
  }
};

const deleteUserProfileMutation = /* GraphQL */ `
  mutation DeleteUserProfile($input: DeleteUserProfileInput!) {
    deleteUserProfile(input: $input) {
      owner
    }
  }
`;

async function deleteUserProfile(owner: string): Promise<boolean> {
  try {
    const result = (await appsyncClient.graphql({
      query: deleteUserProfileMutation,
      variables: { input: { owner } }
    })) as GraphQLResult<any>;

    logger.info('Deleted User Profile', { owner, result });

    return result.errors?.length === 0;
  } catch (error) {
    logger.error('Error from AppSync:', { error });
    throw new Error('Error from AppSync');
  }
}

const listCommentsQuery = /* GraphQL */ `
  query ListComments($owner: String) {
    listComments(filter: { owner: { eq: $owner } }) {
      items {
        id
      }
      nextToken
    }
  }
`;

const listCommentsNextQuery = /* GraphQL */ `
  query ListComments($owner: String, $nextToken: String = "") {
    listComments(filter: { owner: { eq: $owner } }, nextToken: $nextToken) {
      items {
        id
      }
      nextToken
    }
  }
`;

const deleteCommentMutation = /* GraphQL */ `
  mutation DeleteComment($input: DeleteCommentInput!) {
    deleteComment(input: $input) {
      id
      owner
    }
  }
`;

async function deleteComments(owner: string): Promise<boolean> {
  try {
    let nextToken: string | null = null;
    let comments: any[] = [];

    // Loop to get all comments
    do {
      const result = (await appsyncClient.graphql({
        query: nextToken ? listCommentsNextQuery : listCommentsQuery,
        variables: { owner, nextToken }
      })) as GraphQLResult<any>;

      logger.debug('List Comments', { owner, result });

      comments = comments.concat(result?.data?.listComments?.items || []);
      nextToken = result?.data?.listComments?.nextToken || null;
    } while (nextToken);

    // iterate over each comment and delete it
    await Promise.all(
      comments.map((comment: any) =>
        appsyncClient.graphql({
          query: deleteCommentMutation,
          variables: { input: { id: comment.id } }
        })
      )
    );

    logger.info('Deleted comments', { owner, count: comments.length });
    return true;
  } catch (error) {
    logger.error('Error from AppSync:', { error });
    throw new Error('Error from AppSync');
  }
}

const listDailyLifescoreByOwnerAndCreatedAtQuery = /* GraphQL */ `
  query ListDailyLifescoreByOwnerAndCreatedAt($owner: String!) {
    listDailyLifescoreByOwnerAndCreatedAt(owner: $owner) {
      items {
        id
      }
      nextToken
    }
  }
`;

const listDailyLifescoreByOwnerAndCreatedAtNextQuery = /* GraphQL */ `
  query ListDailyLifescoreByOwnerAndCreatedAt(
    $owner: String!
    $nextToken: String = ""
  ) {
    listDailyLifescoreByOwnerAndCreatedAt(
      owner: $owner
      nextToken: $nextToken
    ) {
      items {
        id
      }
      nextToken
    }
  }
`;

const deleteDailyLifescoreMutation = /* GraphQL */ `
  mutation DeleteDailyLifescore($input: DeleteDailyLifescoreInput!) {
    deleteDailyLifescore(input: $input) {
      id
      owner
    }
  }
`;

async function deleteDailyLifescores(owner: string): Promise<boolean> {
  try {
    // Loop to get all daily lifescores
    let nextToken: string = '';
    let dailyLifescores: any[] = [];

    do {
      logger.debug('Fetching Daily Lifescores', { owner, nextToken });
      const result = (await appsyncClient.graphql({
        query: nextToken
          ? listDailyLifescoreByOwnerAndCreatedAtNextQuery
          : listDailyLifescoreByOwnerAndCreatedAtQuery,
        variables: { owner, nextToken }
      })) as GraphQLResult<any>;

      logger.debug('List Daily Lifescores', { owner, result });

      dailyLifescores = dailyLifescores.concat(
        result?.data?.listDailyLifescoreByOwnerAndCreatedAt?.items || []
      );
      nextToken =
        result?.data?.listDailyLifescoreByOwnerAndCreatedAt?.nextToken;
    } while (nextToken);

    // iterate over each daily lifescore and delete it
    await Promise.all(
      dailyLifescores.map((dailyLifescore: any) =>
        appsyncClient.graphql({
          query: deleteDailyLifescoreMutation,
          variables: { input: { id: dailyLifescore.id } }
        })
      )
    );

    logger.info('Deleted daily lifescores', {
      owner,
      count: dailyLifescores.length
    });
    return true;
  } catch (error) {
    logger.error('Error from AppSync:', { error });
    throw new Error('Error from AppSync');
  }
}

const listMonthlyLifescoreByOwnerAndCreatedAtQuery = /* GraphQL */ `
  query ListMonthlyLifescoreByOwnerAndCreatedAt($owner: String!) {
    listMonthlyLifescoreByOwnerAndCreatedAt(owner: $owner) {
      items {
        id
      }
      nextToken
    }
  }
`;

const listMonthlyLifescoreByOwnerAndCreatedAtNextQuery = /* GraphQL */ `
  query ListMonthlyLifescoreByOwnerAndCreatedAt(
    $owner: String!
    $nextToken: String = ""
  ) {
    listMonthlyLifescoreByOwnerAndCreatedAt(
      owner: $owner
      nextToken: $nextToken
    ) {
      items {
        id
      }
      nextToken
    }
  }
`;

const deleteMonthlyLifescoreMutation = /* GraphQL */ `
  mutation DeleteMonthlyLifescore($input: DeleteMonthlyLifescoreInput!) {
    deleteMonthlyLifescore(input: $input) {
      id
      owner
    }
  }
`;

async function deleteMonthlyLifescores(owner: string): Promise<boolean> {
  try {
    // Loop to get all the Monthly Lifescores
    let nextToken: string | null = null;
    let monthlyLifescores: any[] = [];

    do {
      logger.debug('Fetching Monthly Lifescores', { owner, nextToken });
      const result = (await appsyncClient.graphql({
        query: nextToken
          ? listMonthlyLifescoreByOwnerAndCreatedAtNextQuery
          : listMonthlyLifescoreByOwnerAndCreatedAtQuery,
        variables: { owner, nextToken }
      })) as GraphQLResult<any>;

      logger.debug('List Monthly Lifescores', { owner, result });

      monthlyLifescores = monthlyLifescores.concat(
        result?.data?.listMonthlyLifescoreByOwnerAndCreatedAt?.items || []
      );
      nextToken =
        result?.data?.listMonthlyLifescoreByOwnerAndCreatedAt?.nextToken;
    } while (nextToken);

    // iterate over each monthly lifescore and delete it
    await Promise.all(
      monthlyLifescores.map((monthlyLifescore: any) =>
        appsyncClient.graphql({
          query: deleteMonthlyLifescoreMutation,
          variables: { input: { id: monthlyLifescore.id } }
        })
      )
    );

    logger.info('Deleted monthly lifescores', {
      owner,
      count: monthlyLifescores.length
    });
    return true;
  } catch (error) {
    logger.error('Error from AppSync:', { error });
    throw new Error('Error from AppSync');
  }
}

const listDashboardStreakByOwnerAndLastActiveDateQuery = /* GraphQL */ `
  query ListDashboardStreakByOwnerAndLastActiveDate($owner: String!) {
    listDashboardStreakByOwnerAndLastActiveDate(owner: $owner) {
      items {
        id
      }
      nextToken
    }
  }
`;

const listDashboardStreakByOwnerAndLastActiveDateNextQuery = /* GraphQL */ `
  query ListDashboardStreakByOwnerAndLastActiveDate(
    $owner: String!
    $nextToken: String = ""
  ) {
    listDashboardStreakByOwnerAndLastActiveDate(
      owner: $owner
      nextToken: $nextToken
    ) {
      items {
        id
      }
      nextToken
    }
  }
`;

const deleteDashboardStreakMutation = /* GraphQL */ `
  mutation DeleteDashboardStreak($input: DeleteDashboardStreakInput!) {
    deleteDashboardStreak(input: $input) {
      id
      owner
    }
  }
`;

async function deleteDashboardStreaks(owner: string): Promise<boolean> {
  try {
    // Loop to get all the dashboard streaks
    let nextToken: string | null = null;
    let dashboardStreaks: any[] = [];

    do {
      const result = (await appsyncClient.graphql({
        query: nextToken
          ? listDashboardStreakByOwnerAndLastActiveDateNextQuery
          : listDashboardStreakByOwnerAndLastActiveDateQuery,
        variables: { owner, nextToken }
      })) as GraphQLResult<any>;

      logger.debug('List Dashboard Streaks', { owner, result });

      dashboardStreaks = dashboardStreaks.concat(
        result?.data?.listDashboardStreakByOwnerAndLastActiveDate?.items || []
      );
      nextToken =
        result?.data?.listDashboardStreakByOwnerAndLastActiveDate?.nextToken;
    } while (nextToken);

    // iterate over each dashboard streak and delete it
    await Promise.all(
      dashboardStreaks.map((dashboardStreak: any) =>
        appsyncClient.graphql({
          query: deleteDashboardStreakMutation,
          variables: { input: { id: dashboardStreak.id } }
        })
      )
    );

    logger.info('Deleted dashboard streaks', {
      owner,
      count: dashboardStreaks.length
    });
    return true;
  } catch (error) {
    logger.error('Error from AppSync:', { error });
    throw new Error('Error from AppSync');
  }
}

const listEntityLikeByUserProfileIdQuery = /* GraphQL */ `
  query ListEntityLikeByUserProfileId($userProfileId: ID!) {
    listEntityLikeByUserProfileId(userProfileId: $userProfileId) {
      items {
        id
      }
      nextToken
    }
  }
`;

const listEntityLikeByUserProfileIdNextQuery = /* GraphQL */ `
  query ListEntityLikeByUserProfileId(
    $userProfileId: ID!
    $nextToken: String = ""
  ) {
    listEntityLikeByUserProfileId(
      userProfileId: $userProfileId
      nextToken: $nextToken
    ) {
      items {
        id
      }
      nextToken
    }
  }
`;

const deleteEntityLikeMutation = /* GraphQL */ `
  mutation DeleteEntityLike($input: DeleteEntityLikeInput!) {
    deleteEntityLike(input: $input) {
      id
      userProfileId
    }
  }
`;

async function deleteEntityLikes(owner: string): Promise<boolean> {
  try {
    // Loop to get all entity likes
    let nextToken: string | null = null;
    let entityLikes: any[] = [];

    do {
      const result = (await appsyncClient.graphql({
        query: nextToken
          ? listEntityLikeByUserProfileIdNextQuery
          : listEntityLikeByUserProfileIdQuery,
        variables: { userProfileId: owner, nextToken }
      })) as GraphQLResult<any>;

      logger.debug('List Entity Likes', { owner, result });

      entityLikes = entityLikes.concat(
        result?.data?.listEntityLikeByUserProfileId?.items || []
      );
      nextToken = result?.data?.listEntityLikeByUserProfileId?.nextToken;
    } while (nextToken);

    // iterate over each entity like and delete it
    await Promise.all(
      entityLikes.map((entityLike: any) =>
        appsyncClient.graphql({
          query: deleteEntityLikeMutation,
          variables: { input: { id: entityLike.id } }
        })
      )
    );

    logger.info('Deleted entity likes', { owner, count: entityLikes.length });
    return true;
  } catch (error) {
    logger.error('Error from AppSync:', { error });
    throw new Error('Error from AppSync');
  }
}

const listJournalByOwnerQuery = /* GraphQL */ `
  query ListJournalByOwner($owner: String!) {
    listJournalByOwner(owner: $owner) {
      items {
        id
      }
      nextToken
    }
  }
`;

const listJournalByOwnerNextQuery = /* GraphQL */ `
  query ListJournalByOwner($owner: String!, $nextToken: String = "") {
    listJournalByOwner(owner: $owner, nextToken: $nextToken) {
      items {
        id
      }
      nextToken
    }
  }
`;

const deleteJournalMutation = /* GraphQL */ `
  mutation DeleteJournal($input: DeleteJournalInput!) {
    deleteJournal(input: $input) {
      id
      owner
    }
  }
`;

async function deleteJournals(owner: string): Promise<boolean> {
  try {
    // Loop to get all journals
    let nextToken: string | null = null;
    let journals: any[] = [];

    do {
      const result = (await appsyncClient.graphql({
        query: nextToken
          ? listJournalByOwnerNextQuery
          : listJournalByOwnerQuery,
        variables: { owner, nextToken }
      })) as GraphQLResult<any>;

      logger.debug('List Journals', { owner, result });

      journals = journals.concat(result?.data?.listJournalByOwner?.items || []);
      nextToken = result?.data?.listJournalByOwner?.nextToken;
    } while (nextToken);

    // iterate over each journal and delete it
    await Promise.all(
      journals.map((journal: any) =>
        appsyncClient.graphql({
          query: deleteJournalMutation,
          variables: { input: { id: journal.id } }
        })
      )
    );

    logger.info('Deleted journals', { owner, count: journals.length });
    return true;
  } catch (error) {
    logger.error('Error from AppSync:', { error });
    throw new Error('Error from AppSync');
  }
}

const listLeaderboardDashboardStreaksQuery = /* GraphQL */ `
  query ListLeaderboardDashboardStreaks($owner: String!) {
    listLeaderboardDashboardStreaks(filter: { owner: { eq: $owner } }) {
      items {
        id
      }
      nextToken
    }
  }
`;

const listLeaderboardDashboardStreaksNextQuery = /* GraphQL */ `
  query ListLeaderboardDashboardStreaks(
    $owner: String!
    $nextToken: String = ""
  ) {
    listLeaderboardDashboardStreaks(
      filter: { owner: { eq: $owner } }
      nextToken: $nextToken
    ) {
      items {
        id
      }
      nextToken
    }
  }
`;

const deleteLeaderboardDashboardStreakMutation = /* GraphQL */ `
  mutation DeleteLeaderboardDashboardStreak(
    $input: DeleteLeaderboardDashboardStreakInput!
  ) {
    deleteLeaderboardDashboardStreak(input: $input) {
      id
      owner
    }
  }
`;

async function deleteLeaderboardDashboardStreaks(
  owner: string
): Promise<boolean> {
  try {
    // Loop to get all leaderboard dashboard streaks
    let nextToken: string | null = null;
    let leaderboardDashboardStreaks: any[] = [];

    do {
      const result = (await appsyncClient.graphql({
        query: nextToken
          ? listLeaderboardDashboardStreaksNextQuery
          : listLeaderboardDashboardStreaksQuery,
        variables: { owner, nextToken }
      })) as GraphQLResult<any>;

      logger.debug('List Leaderboard Dashboard Streaks', { owner, result });

      leaderboardDashboardStreaks = leaderboardDashboardStreaks.concat(
        result?.data?.listLeaderboardDashboardStreaks?.items || []
      );
      nextToken = result?.data?.listLeaderboardDashboardStreaks?.nextToken;
    } while (nextToken);

    // iterate over each leaderboard dashboard streak and delete it
    await Promise.all(
      leaderboardDashboardStreaks.map((leaderboardDashboardStreak: any) =>
        appsyncClient.graphql({
          query: deleteLeaderboardDashboardStreakMutation,
          variables: { input: { id: leaderboardDashboardStreak.id } }
        })
      )
    );

    logger.info('Deleted leaderboard dashboard streaks', {
      owner,
      count: leaderboardDashboardStreaks.length
    });
    return true;
  } catch (error) {
    logger.error('Error from AppSync:', { error });
    throw new Error('Error from AppSync');
  }
}

const listNotesByOwnerQuery = /* GraphQL */ `
  query ListNotesByOwner($owner: String!) {
    listNotesByOwner(owner: $owner) {
      items {
        owner
        entityId
        parentId
      }
      nextToken
    }
  }
`;

const listNotesByOwnerNextQuery = /* GraphQL */ `
  query ListNotesByOwner($owner: String!, $nextToken: String = "") {
    listNotesByOwner(owner: $owner, nextToken: $nextToken) {
      items {
        owner
        entityId
        parentId
      }
      nextToken
    }
  }
`;

const deleteNoteMutation = /* GraphQL */ `
  mutation DeleteNote($input: DeleteNoteInput!) {
    deleteNote(input: $input) {
      owner
      entityId
      parentId
    }
  }
`;

async function deleteNotes(owner: string): Promise<boolean> {
  try {
    // Loop to get all notes
    let nextToken: string | null = null;
    let notes: any[] = [];

    do {
      const result = (await appsyncClient.graphql({
        query: nextToken ? listNotesByOwnerNextQuery : listNotesByOwnerQuery,
        variables: { owner, nextToken }
      })) as GraphQLResult<any>;

      logger.debug('List Notes', { owner, result });

      notes = notes.concat(result?.data?.listNotesByOwner?.items || []);
      nextToken = result?.data?.listNotesByOwner?.nextToken;
    } while (nextToken);

    // iterate over each note and delete it
    await Promise.all(
      notes.map((note: any) =>
        appsyncClient.graphql({
          query: deleteNoteMutation,
          variables: {
            input: { owner, entityId: note.entityId, parentId: note.parentId }
          }
        })
      )
    );

    logger.info('Deleted notes', { owner, count: notes.length });
    return true;
  } catch (error) {
    logger.error('Error from AppSync:', { error });
    throw new Error('Error from AppSync');
  }
}

const listRecentlyPlayedsQuery = /* GraphQL */ `
  query ListRecentlyPlayeds($owner: String) {
    listRecentlyPlayeds(filter: { owner: { eq: $owner } }) {
      items {
        id
      }
      nextToken
    }
  }
`;

const listRecentlyPlayedsNextQuery = /* GraphQL */ `
  query ListRecentlyPlayeds($owner: String, $nextToken: String = "") {
    listRecentlyPlayeds(
      filter: { owner: { eq: $owner } }
      nextToken: $nextToken
    ) {
      items {
        id
      }
      nextToken
    }
  }
`;

const deleteRecentlyPlayedMutation = /* GraphQL */ `
  mutation DeleteRecentlyPlayed($input: DeleteRecentlyPlayedInput!) {
    deleteRecentlyPlayed(input: $input) {
      id
      owner
    }
  }
`;

async function deleteRecentlyPlayeds(owner: string): Promise<boolean> {
  try {
    // Loop to get all recently playeds
    let nextToken: string | null = null;
    let recentlyPlayeds: any[] = [];

    do {
      const result = (await appsyncClient.graphql({
        query: nextToken
          ? listRecentlyPlayedsNextQuery
          : listRecentlyPlayedsQuery,
        variables: { owner, nextToken }
      })) as GraphQLResult<any>;

      logger.debug('List Recently Playeds', { owner, result });

      recentlyPlayeds = recentlyPlayeds.concat(
        result?.data?.listRecentlyPlayeds?.items || []
      );
      nextToken = result?.data?.listRecentlyPlayeds?.nextToken;
    } while (nextToken);

    // iterate over each recently played and delete it
    await Promise.all(
      recentlyPlayeds.map((recentlyPlayed: any) =>
        appsyncClient.graphql({
          query: deleteRecentlyPlayedMutation,
          variables: { input: { id: recentlyPlayed.id } }
        })
      )
    );

    logger.info('Deleted recently playeds', {
      owner,
      count: recentlyPlayeds.length
    });
    return true;
  } catch (error) {
    logger.error('Error from AppSync:', { error });
    throw new Error('Error from AppSync');
  }
}

const listUserExternalIdentifiersQuery = /* GraphQL */ `
  query ListUserExternalIdentifiers($owner: String!) {
    listUserExternalIdentifierByOwnerAndType(owner: $owner) {
      items {
        owner
        externalIdentifier
      }
      nextToken
    }
  }
`;

const listUserExternalIdentifiersNextQuery = /* GraphQL */ `
  query ListUserExternalIdentifiers($owner: String!, $nextToken: String = "") {
    listUserExternalIdentifierByOwnerAndType(
      owner: $owner
      nextToken: $nextToken
    ) {
      items {
        owner
        externalIdentifier
      }
      nextToken
    }
  }
`;

const deleteUserExternalIdentifierMutation = /* GraphQL */ `
  mutation DeleteUserExternalIdentifier(
    $input: DeleteUserExternalIdentifierInput!
  ) {
    deleteUserExternalIdentifier(input: $input) {
      owner
      externalIdentifier
    }
  }
`;

async function deleteUserExternalIdentifiers(owner: string): Promise<boolean> {
  try {
    // Loop to get all user external identifiers
    let nextToken: string | null = null;
    let userExternalIdentifiers: any[] = [];

    do {
      const result = (await appsyncClient.graphql({
        query: nextToken
          ? listUserExternalIdentifiersNextQuery
          : listUserExternalIdentifiersQuery,
        variables: { owner, nextToken }
      })) as GraphQLResult<any>;

      logger.debug('List User External Identifiers', { owner, result });

      userExternalIdentifiers = userExternalIdentifiers.concat(
        result?.data?.listUserExternalIdentifiers?.items || []
      );
      nextToken = result?.data?.listUserExternalIdentifiers?.nextToken;
    } while (nextToken);

    // iterate over each user external identifier and delete it
    await Promise.all(
      userExternalIdentifiers.map((userExternalIdentifier: any) =>
        appsyncClient.graphql({
          query: deleteUserExternalIdentifierMutation,
          variables: {
            input: {
              owner,
              externalIdentifier: userExternalIdentifier.externalIdentifier
            }
          }
        })
      )
    );

    logger.info('Deleted user external identifiers', {
      owner,
      count: userExternalIdentifiers.length
    });
    return true;
  } catch (error) {
    logger.error('Error from AppSync:', { error });
    throw new Error('Error from AppSync');
  }
}

const listEventRsvpQuery = /* GraphQL */ `
  query ListEventRsvpByOwnerAndParentTypeAndEventStartTimeAndCreatedAt(
    $owner: String!
  ) {
    listEventRsvpByOwnerAndParentTypeAndEventStartTimeAndCreatedAt(
      owner: $owner
    ) {
      items {
        owner
        parentId
      }
      nextToken
    }
  }
`;

const listEventRsvpNextQuery = /* GraphQL */ `
  query ListEventRsvpByOwnerAndParentTypeAndEventStartTimeAndCreatedAt(
    $owner: String!
    $nextToken: String = ""
  ) {
    listEventRsvpByOwnerAndParentTypeAndEventStartTimeAndCreatedAt(
      owner: $owner
      nextToken: $nextToken
    ) {
      items {
        owner
        parentId
      }
      nextToken
    }
  }
`;

const deleteEventRsvpMutation = /* GraphQL */ `
  mutation DeleteEventRsvp($input: DeleteEventRsvpInput!) {
    deleteEventRsvp(input: $input) {
      owner
      parentId
    }
  }
`;

async function deleteEventRsvps(owner: string): Promise<boolean> {
  try {
    // Loop to get all event rsvps
    let nextToken: string | null = null;
    let eventRsvps: any[] = [];

    do {
      const result = (await appsyncClient.graphql({
        query: nextToken ? listEventRsvpNextQuery : listEventRsvpQuery,
        variables: { owner, nextToken }
      })) as GraphQLResult<any>;

      logger.debug('List Event Rsvps', { owner, result });

      eventRsvps = eventRsvps.concat(
        result?.data
          ?.listEventRsvpByOwnerAndParentTypeAndEventStartTimeAndCreatedAt
          ?.items || []
      );
      nextToken =
        result?.data
          ?.listEventRsvpByOwnerAndParentTypeAndEventStartTimeAndCreatedAt
          ?.nextToken;
    } while (nextToken);

    // iterate over each event rsvp and delete it
    await Promise.all(
      eventRsvps.map((eventRsvp: any) =>
        appsyncClient.graphql({
          query: deleteEventRsvpMutation,
          variables: {
            input: { owner, parentId: eventRsvp.parentId }
          }
        })
      )
    );

    logger.info('Deleted event rsvps', { owner, count: eventRsvps.length });
    return true;
  } catch (error) {
    logger.error('Error from AppSync:', { error });
    throw new Error('Error from AppSync');
  }
}
