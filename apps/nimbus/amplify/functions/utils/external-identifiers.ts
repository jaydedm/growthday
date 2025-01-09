import { GeneratedMutation, GeneratedQuery } from '@aws-amplify/api-graphql';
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

const updateExternalIdentifierGraphqlQuery = /* GraphQL */ `
  mutation UpdateExternalIdentifier($input: UpdateUserExternalIdentifierInput!) {
    updateUserExternalIdentifier(input: $input) {
      createdAt
      externalIdentifier
      owner
      type
      updatedAt
    }
  }
` as GeneratedMutation<
  CreateExternalIdentifierVariables,
  { updateUserExternalIdentifier?: ExternalIdentifier | null }
>;

export async function updateExternalIdentifierQuery(
  input: CreateExternalIdentifierInput,
  logger: Logger
) {
  logger.debug('Updating external identifier', {
    type: input.type,
    owner: input.owner,
    identifier: input.externalIdentifier
  });

  try {
    const result = await appsyncClient.graphql({
      query: updateExternalIdentifierGraphqlQuery,
      variables: { input }
    });

    if (result.errors?.length) {
      throw new Error(result.errors[0].message);
    }

    logger.info('Successfully updated external identifier', {
      type: input.type,
      owner: input.owner
    });

    return result.data?.updateUserExternalIdentifier;
  } catch (error) {
    logger.error('Failed to update external identifier', {
      error,
      type: input.type,
      owner: input.owner
    });
    // fail silently
  }
}

export async function upsertExternalIdentifier(
  owner: string,
  type:
    | 'UUID'
    | 'EMAIL'
    | 'STRIPE_GROWTHDAYINC'
    | 'STRIPE_GROWTHDAY'
    | 'KAJABI'
    | 'FIRST_PROMOTER'
    | null
    | undefined,
  externalIdentifier: string,
  logger: Logger
) {
  if (!externalIdentifier) {
    logger.warn('External identifier is empty, skipping upsert operation', {
      owner,
      type
    });
    return;
  }

  logger.info('Checking external identifier for user', {
    owner,
    type,
    externalIdentifier
  });

  // Fetch the existing external identifier
  const existingIdentifiers = await getExternalIdentifierQuery(
    {
      owner,
      type: { eq: type }
    },
    logger
  );

  if (!existingIdentifiers || existingIdentifiers.length === 0) {
    // If no identifier exists, create a new one
    logger.info('No external identifier found, creating new one', {
      owner,
      type,
      externalIdentifier
    });

    await createExternalIdentifierQuery(
      {
        owner,
        externalIdentifier,
        type
      },
      logger
    );
  } else {
    const existingIdentifier =
      existingIdentifiers.length > 0
        ? existingIdentifiers[0].externalIdentifier
        : null;

    if (existingIdentifier !== externalIdentifier) {
      // If the identifier exists but is different, update it
      logger.info('Existing external identifier is different, updating', {
        owner,
        type,
        existingIdentifier,
        newIdentifier: externalIdentifier
      });

      await updateExternalIdentifierQuery(
        {
          owner,
          externalIdentifier,
          type
        },
        logger
      );
    } else {
      // If the identifier matches, no action needed
      logger.info('External identifier matches, no update needed', {
        owner,
        type,
        externalIdentifier
      });
    }
  }
}
