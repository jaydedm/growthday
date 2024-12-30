import { GeneratedQuery, GeneratedMutation } from '@aws-amplify/api-graphql';
import { Logger } from '@aws-lambda-powertools/logger';
import { Schema } from '../../data/resource';
import { appsyncClient } from './appsync-client';

export type CreateExternalIdentifierInput =
  Schema['UserExternalIdentifier']['createType'];

export type CreateExternalIdentifierVariables = {
  input: CreateExternalIdentifierInput;
};

export type ExternalIdentifier = Schema['UserExternalIdentifier']['type'];

export type ExternalIdentifierType = ExternalIdentifier['type'];

export type GetExternalIdentifierVariables = {
  owner: string;
  type?: {
    eq?: ExternalIdentifierType;
    beginsWith?: ExternalIdentifierType;
  };
};

const createExternalIdentifierGraphqlQuery = /* GraphQL */ `
  mutation CreateExternalIdentifier($input: CreateUserExternalIdentifierInput!) {
    createUserExternalIdentifier(input: $input) {
      createdAt
      externalIdentifier
      owner
      type
      updatedAt
    }
  }
` as GeneratedMutation<
  CreateExternalIdentifierVariables,
  { createUserExternalIdentifier?: ExternalIdentifier | null }
>;

const getExternalIdentifierGraphqlQuery = /* GraphQL */ `
  query GetUserExternalIdentifier(
    $owner: String!
    $type: ModelStringKeyConditionInput
  ) {
    listUserExternalIdentifierByOwnerAndType(owner: $owner, type: $type) {
      items {
        createdAt
        externalIdentifier
        owner
        type
        updatedAt
      }
    }
  }
` as GeneratedQuery<
  GetExternalIdentifierVariables,
  {
    listUserExternalIdentifierByOwnerAndType?: { items?: ExternalIdentifier[] };
  }
>;

export async function createExternalIdentifierQuery(
  input: CreateExternalIdentifierInput,
  logger: Logger
) {
  logger.debug('Creating external identifier', {
    type: input.type,
    owner: input.owner,
    identifier: input.externalIdentifier
  });

  try {
    const result = await appsyncClient.graphql({
      query: createExternalIdentifierGraphqlQuery,
      variables: { input }
    });

    if (result.errors?.length) {
      throw new Error(result.errors[0].message);
    }

    logger.info('Successfully created external identifier', {
      type: input.type,
      owner: input.owner
    });

    return result.data?.createUserExternalIdentifier;
  } catch (error) {
    logger.error('Failed to create external identifier', {
      error,
      type: input.type,
      owner: input.owner
    });
    // fail silently
  }
}

export async function getExternalIdentifierQuery(
  variables: GetExternalIdentifierVariables,
  logger: Logger
) {
  logger.debug('Fetching external identifier', {
    type: variables.type,
    owner: variables.owner
  });

  try {
    const result = await appsyncClient.graphql({
      query: getExternalIdentifierGraphqlQuery,
      variables
    });

    if (result.errors?.length) {
      throw new Error(result.errors[0].message);
    }

    logger.info('Successfully retrieved external identifier', {
      type: variables.type,
      owner: variables.owner
    });

    return result.data?.listUserExternalIdentifierByOwnerAndType?.items ?? [];
  } catch (error) {
    logger.error('Failed to fetch external identifier', {
      error,
      type: variables.type,
      owner: variables.owner
    });
    // fail silently
  }
}
