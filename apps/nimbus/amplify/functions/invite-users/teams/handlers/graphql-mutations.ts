import type { Logger } from '@aws-lambda-powertools/logger';
import type { Schema } from '../../../../data/resource';
import { AppsyncMutation } from '../../../types/graphql-types';
import { appsyncClient } from '../../../utils/appsync-client';
import { Team } from './graphql-queries';

export type UpdateTeamInput = Schema['Team']['updateType'];
export type UpdateTeamVariables = {
  input: UpdateTeamInput;
  condition?: {
    version?: { eq?: number };
  };
};

export const updateTeamMutation = /* GraphQL */ `mutation UpdateTeam(
  $condition: ModelTeamConditionInput
  $input: UpdateTeamInput!
) {
  updateTeam(condition: $condition, input: $input) {
    createdAt
    id
    members {
      nextToken
      __typename
    }
    owner
    stripePriceId
    subscriptionId
    totalSeats
    updatedAt
    usedSeats
    invitationState
    version
    subscriptionState
    subscriptionItemId
    __typename
  }
}
` as AppsyncMutation<UpdateTeamVariables, { updateTeam: Team }>;

export async function updateTeam(
  input: UpdateTeamInput,
  version: number,
  logger: Logger
) {
  logger.debug('Updating team', { input, version });

  try {
    const response = await appsyncClient.graphql({
      query: updateTeamMutation,
      variables: {
        input,
        condition: { version: { eq: version } }
      }
    });

    if (response.errors?.length) {
      logger.error('Error updating team', { errors: response.errors });
      throw response.errors;
    }

    logger.info('Team updated successfully', { teamId: input.id });
    return response.data.updateTeam;
  } catch (error) {
    logger.error('Exception occurred while updating team', { error });
    throw error;
  }
}

export type TeamMember = Schema['TeamMember']['type'];
export type CreateTeamMemberInput = Schema['TeamMember']['createType'];

export const createTeamMemberMutation =
  /* GraphQL */ `mutation CreateTeamMember(
  $condition: ModelTeamMemberConditionInput
  $input: CreateTeamMemberInput!
) {
  createTeamMember(condition: $condition, input: $input) {
    id
    createdAt
    email
    firstName
    lastName
    owner
    subscriptionState
    team {
      createdAt
      version
      id
      owner
      stripePriceId
      subscriptionId
      totalSeats
      updatedAt
      usedSeats
      subscriptionState
      subscriptionItemId
      __typename
    }
    teamId
    updatedAt
    __typename
  }
}
` as AppsyncMutation<
    { input: CreateTeamMemberInput },
    { createTeamMember: TeamMember }
  >;

export async function createTeamMember(
  input: CreateTeamMemberInput,
  logger: Logger
) {
  logger.debug('Creating team member', { input });

  try {
    const response = await appsyncClient.graphql({
      query: createTeamMemberMutation,
      variables: {
        input
      }
    });

    if (response.errors?.length) {
      logger.error('Error creating team member', { errors: response.errors });
      throw response.errors;
    }

    logger.info('Team member added successfully', { owner: input.owner });
    return response.data;
  } catch (error) {
    logger.error('Exception occurred while creating team member', { error });
    throw error;
  }
}

export type UpdateTeamMemberInput = Schema['TeamMember']['updateType'];

export const updateTeamMemberMutation =
  /* GraphQL */ `mutation UpdateTeamMember(
  $condition: ModelTeamMemberConditionInput
  $input: UpdateTeamMemberInput!
) {
  updateTeamMember(condition: $condition, input: $input) {
    id
    createdAt
    email
    firstName
    lastName
    owner
    subscriptionState
    team {
      createdAt
      id
      invitationState
      owner
      stripePriceId
      subscriptionId
      subscriptionItemId
      subscriptionState
      totalSeats
      updatedAt
      usedSeats
      version
      __typename
    }
    teamId
    updatedAt
    __typename
  }
}
` as AppsyncMutation<
    { input: UpdateTeamMemberInput },
    { updateTeamMember: TeamMember }
  >;

export async function updateTeamMember(
  input: UpdateTeamMemberInput,
  logger: Logger
) {
  logger.debug('Updating team member', { input });

  try {
    const response = await appsyncClient.graphql({
      query: updateTeamMemberMutation,
      variables: {
        input
      }
    });

    if (response.errors?.length) {
      logger.error('Error updating team member', { errors: response.errors });
      throw response.errors;
    }

    logger.info('Team member updated successfully', { owner: input.owner });
    return response.data;
  } catch (error) {
    logger.error('Exception occurred while updating team member', { error });
    throw error;
  }
}
