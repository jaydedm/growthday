import type {
  DynamoDBBatchResponse,
  DynamoDBRecord,
  DynamoDBStreamHandler
} from 'aws-lambda';
import { Logger } from '@aws-lambda-powertools/logger';
import { GraphQLError } from 'graphql/error/GraphQLError';
import { appsyncClient } from '../utils/appsync-client';
import {
  createSocialProofMutation,
  getSocialProofQuery,
  updateSocialProofMutation
} from './graphql';
import { SocialProofSelectedSet, SocialProofUpdate } from './types';
import { GraphQLResult } from 'aws-amplify/api';

/**
 * Generalized handler function for processing DynamoDB stream events and updating social proof data.
 * @param countField - The specific count field to update (e.g., 'commentsCount', 'viewerCount').
 * @param loggerServiceName - The service name to use for the logger.
 * @param getEntityIdFn - The function to get the entity ID from the DynamoDB record.
 * @returns - The response containing any batch item failures.
 */
export const createStreamHandler = (
  countField:
    | 'commentsCount'
    | 'viewerCount'
    | 'likesCount'
    | 'joinCount'
    | 'rsvpCount',
  loggerServiceName: string,
  getEntityIdFn: (record: DynamoDBRecord) => string | null,
  onSuccessFn: (logger: Logger) => Promise<void> = async (logger: Logger) => {}
): DynamoDBStreamHandler => {
  const logger = new Logger({
    logLevel: 'INFO',
    serviceName: loggerServiceName
  });

  return async (event) => {
    logger.debug(`Processing event: ${JSON.stringify(event)}`);
    const errors: DynamoDBBatchResponse = { batchItemFailures: [] };

    for (const record of event.Records) {
      logger.debug(`Processing record: ${record.eventID}`);
      logger.info(`Event Type: ${record.eventName}`);

      const parentId = getEntityIdFn(record);
      if (!parentId) {
        logger.warn(`No parentId found in record ${record.eventID}. Skipping.`);
        continue;
      }

      const increment = getIncrement(record);
      if (increment === 0) {
        logger.info(
          `No increment needed for record ${record.eventID}. Skipping.`
        );
        continue;
      }

      logger.info(
        `Updating ${parentId} by adding ${increment} to ${countField}`
      );
      try {
        await updateSocialProof(parentId, logger, (old) => ({
          [countField]: (old?.[countField] ?? 0) + increment
        }));
      } catch (e) {
        logger.error(
          `Could not update ${countField} for entity ID ${parentId} due to error: ${
            e instanceof GraphQLError ? JSON.stringify(e) : e
          }`
        );
        errors.batchItemFailures.push({
          itemIdentifier: record.dynamodb?.SequenceNumber ?? ''
        });
      }
    }

    logger.info(`Processed ${event.Records.length} records.`);
    await onSuccessFn(logger);
    return errors;
  };
};

/**
 * Function to perform transactional updates on social proof
 * Reads the existing social proof and applies user-defined updates on it
 * Throws an error in case of failure, which might be due to a race condition.
 */
export async function updateSocialProof(
  parentId: string,
  logger: Logger,
  updater: (old: SocialProofSelectedSet | null) => SocialProofUpdate
) {
  try {
    // Query the current social proof data
    const getResult = (await appsyncClient.graphql({
      query: getSocialProofQuery,
      variables: { parentId }
    })) as GraphQLResult<any>;

    logger.debug(`Social proof query result: ${JSON.stringify(getResult)}`);

    // Handle errors in the GraphQL response
    if (!getResult.data && getResult?.errors?.length) {
      throw new Error(
        `Failed to fetch social proof: ${JSON.stringify(getResult.errors)}`
      );
    }

    const socialProof: SocialProofSelectedSet | null =
      getResult.data.getSocialProof;
    const updatedSocialProof = updater(socialProof);

    if (!socialProof) {
      logger.info(`Creating new social proof for parentId: ${parentId}`);
      await createSocialProof(parentId, updatedSocialProof);
    } else {
      await updateExistingSocialProof(
        parentId,
        socialProof,
        updatedSocialProof,
        logger
      );
    }
  } catch (error) {
    logger.error(
      `Error updating social proof for parentId: ${parentId}: ${error}`
    );
    throw error;
  }
}

/**
 * Updates an existing social proof entry.
 * @param parentId - The ID of the parent entity
 * @param socialProof - The current social proof data
 * @param updatedSocialProof - The updates to apply
 * @param logger - The logger instance
 */
async function updateExistingSocialProof(
  parentId: string,
  socialProof: SocialProofSelectedSet,
  updatedSocialProof: SocialProofUpdate,
  logger: Logger
) {
  const newVersion = (socialProof.version ?? 0) + 1;

  logger.info(
    `Updating social proof to version ${newVersion} with updates: ${JSON.stringify(updatedSocialProof)}`
  );

  const updateResult = (await appsyncClient.graphql({
    query: updateSocialProofMutation,
    variables: {
      condition: { version: { eq: socialProof.version } },
      input: { parentId, version: newVersion, ...updatedSocialProof }
    }
  })) as GraphQLResult<any>;

  if (updateResult?.errors?.length) {
    throw new Error(
      `Failed to update social proof: ${JSON.stringify(updateResult.errors)}`
    );
  }
}

/**
 * Creates a new social proof entry if none exists.
 * @param parentId - The ID of the parent entity
 * @param updatedSocialProof - The social proof data to create
 */
async function createSocialProof(
  parentId: string,
  updatedSocialProof: SocialProofUpdate
) {
  const createResult = (await appsyncClient.graphql({
    query: createSocialProofMutation,
    variables: { input: { parentId, ...updatedSocialProof } }
  })) as GraphQLResult<any>;

  if (createResult?.errors?.length) {
    throw new Error(
      `Failed to create social proof: ${JSON.stringify(createResult.errors)}`
    );
  }
}

export function getIncrement(record: DynamoDBRecord): number {
  if (record.eventName === 'INSERT') return 1;
  if (record.eventName === 'REMOVE') return -1;
  return 0;
}

/**
 * Generic function to get the value of a specified field from a DynamoDB record.
 * @param record - The DynamoDB record.
 * @param fieldName - The name of the field to retrieve (e.g., 'entityId', 'parentId', 'commentId').
 * @returns The value of the specified field or null if not found.
 */
export function getFieldId(
  record: DynamoDBRecord,
  fieldName: string
): string | null {
  if (record.eventName === 'INSERT') {
    return record.dynamodb?.NewImage?.[fieldName]?.S ?? null;
  } else if (record.eventName === 'REMOVE') {
    return record.dynamodb?.OldImage?.[fieldName]?.S ?? null;
  } else if (record.eventName === 'MODIFY') {
    return record.dynamodb?.NewImage?.[fieldName]?.S ?? null;
  }
  return null;
}
