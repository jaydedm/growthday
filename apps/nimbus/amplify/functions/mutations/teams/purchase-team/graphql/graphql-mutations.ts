import type { Logger } from '@aws-lambda-powertools/logger';
import type { Schema } from '../../../../../data/resource';
import { AppsyncMutation } from '../../../../types/graphql-types';
import { appsyncClient } from '../../../../utils/appsync-client';
import type { Team } from '../../../../invite-users/teams/handlers/graphql-queries';

export type CreateTeamInput = Schema['Team']['createType'];

export const createTeamMutation = /* GraphQL */ `mutation CreateTeam(
  $condition: ModelTeamConditionInput
  $input: CreateTeamInput!
) {
  createTeam(condition: $condition, input: $input) {
    createdAt
    id
    members {
      nextToken
      __typename
    }
    owner
    totalSeats
    updatedAt
    usedSeats
    version
    invitationState
    subscriptionState
    subscriptionItemId
    __typename
  }
}
` as AppsyncMutation<{ input: CreateTeamInput }, { createTeam: Team }>;

export async function createTeam(input: CreateTeamInput, logger: Logger) {
  logger.debug('Initiating team creation', { input });

  try {
    const response = await appsyncClient.graphql({
      query: createTeamMutation,
      variables: { input }
    });

    if (response.errors?.length) {
      logger.error('Error creating team', { errors: response.errors });
      throw response.errors;
    }

    logger.info('Team created successfully', {
      teamId: response.data.createTeam.id
    });
    return response.data.createTeam;
  } catch (error) {
    logger.error('Unexpected error during team creation', { error });
    throw error;
  }
}
