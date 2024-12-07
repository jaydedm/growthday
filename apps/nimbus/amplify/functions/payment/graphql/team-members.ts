import { GraphQLResult } from '@aws-amplify/api-graphql';
import { SelectionSet } from '@aws-amplify/data-schema/runtime';
import { Logger } from '@aws-lambda-powertools/logger';
import { Schema } from '../../../data/resource';
import { EnumProductStore } from '../../../strapi-data-sync/functions/sqs/strapi';
import { OverridePathToArray } from '../../../types';
import { appsyncClient } from '../../utils/appsync-client';

export const listTeamMembersGraphqlQuery = /* GraphQL */ `
  query ListTeamMembersQuery($owner: String!) {
    listTeamMembers: listTeamMemberByOwnerAndTeamId(owner: $owner) {
      items {
        teamId
        subscriptionState
        team {
          stripePriceId
          subscriptionId
        }
      }
    }
  }
`;

const teamMemberSelectionSet = [
  'teamId',
  'subscriptionState',
  'team.stripePriceId',
  'team.subscriptionId'
] as const;

export type TeamMember = SelectionSet<
  Schema['TeamMember']['type'],
  typeof teamMemberSelectionSet
>;

export async function listTeamMembers(
  logger: Logger,
  { owner }: { owner: string }
) {
  try {
    logger.info(`Listing team members:`, { owner });
    const { data, errors } = (await appsyncClient.graphql({
      query: listTeamMembersGraphqlQuery,
      variables: {
        owner
      }
    })) as GraphQLResult<{
      listTeamMembers?: { items?: TeamMember[] };
    }>;

    if (errors?.length) {
      logger.error('GraphQL query returned errors', {
        errors
      });
      throw new Error(errors.map((error) => error.message).join(', '));
    }

    const teamMembers = data?.listTeamMembers?.items ?? [];

    logger.debug('Listed team members: ', {
      teamMembers
    });

    return teamMembers;
  } catch (error: any) {
    logger.error('Error occurred while listing team members', {
      errorMessage: error.message,
      errorStack: error.stack
    });
    throw new Error(error.message);
  }
}
