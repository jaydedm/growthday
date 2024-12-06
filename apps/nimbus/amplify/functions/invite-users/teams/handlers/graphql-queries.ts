import type { Schema } from '../../../../data/resource';
import { AppsyncQuery } from '../../../types/graphql-types';
import { appsyncClient } from '../../../utils/appsync-client';
import { Logger } from '@aws-lambda-powertools/logger';

export type Team = Schema['Team']['type'];
export type GetTeamInput = Schema['Team']['identifier'];

export const getTeamQuery = /* GraphQL */ `query GetTeam($id: ID!) {
  getTeam(id: $id) {
    createdAt
    id
    members {
      nextToken
      __typename
    }
    owner
    stripePriceId
    subscriptionId
    invitationState
    totalSeats
    updatedAt
    usedSeats
    version
    subscriptionState
    subscriptionItemId
    __typename
  }
}
` as AppsyncQuery<GetTeamInput, { getTeam: Team }>;

export async function getTeam(input: GetTeamInput, logger: Logger) {
  logger.debug('Fetching team data', { input });

  try {
    const response = await appsyncClient.graphql({
      query: getTeamQuery,
      variables: input
    });

    if (response.errors?.length) {
      logger.error('GraphQL errors occurred while fetching team', {
        errors: response.errors
      });
      throw response.errors;
    }

    logger.debug('Successfully fetched team data');
    return response.data.getTeam;
  } catch (error) {
    logger.error('Error occurred while fetching team', { error });
    throw error;
  }
}
