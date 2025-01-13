import { Logger } from '@aws-lambda-powertools/logger';
import { Schema } from '../../../data/resource';
import { AppsyncMutation } from '../../../functions/types/graphql-types';
import { appsyncClient } from '../../../functions/utils/appsync-client';

export type UserExternalIdentifier = Schema['UserExternalIdentifier']['type'];
export type CreateUserExternalIdentifierInput =
  Schema['UserExternalIdentifier']['createType'];

export const createUserExternalIdentifierMutation = /* GraphQL */ `
  mutation CreateUserExternalIdentifier($input: CreateUserExternalIdentifierInput!) {
    createUserExternalIdentifier(input: $input) {
      createdAt
      externalIdentifier
      owner
      type
    }
  }
` as AppsyncMutation<
  { input: CreateUserExternalIdentifierInput },
  { createUserExternalIdentifier: UserExternalIdentifier }
>;

export async function createUserExternalIdentifier(
  input: CreateUserExternalIdentifierInput,
  logger: Logger
) {
  logger.debug('Creating user external identifier', { input });

  try {
    const response = await appsyncClient.graphql({
      query: createUserExternalIdentifierMutation,
      variables: { input }
    });

    if (response.errors?.length) {
      logger.error('Error creating user external identifier', {
        errors: response.errors
      });
      throw response.errors;
    }

    logger.info('User external identifier created successfully', {
      owner: input.owner
    });
    return response.data.createUserExternalIdentifier;
  } catch (error) {
    logger.error('Exception occurred while creating user external identifier', {
      error
    });
    throw error;
  }
}
