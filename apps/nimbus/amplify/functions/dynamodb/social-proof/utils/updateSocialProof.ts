import { appsyncClient } from '../../../utils/appsync-client';
import {
  createSocialProofMutation,
  getSocialProofQuery,
  updateSocialProofMutation
} from '../graphql';
import { SocialProofSelectedSet } from '../types';
import { Logger } from '@aws-lambda-powertools/logger';

export type SocialProofUpdate = Partial<
  Pick<SocialProofSelectedSet, 'likesCount' | 'commentsCount' | 'viewerCount'>
>;

/**
 * Function to perform transactional updates on social proof
 * Reads the existing social proof and applies user defined updates on it
 * Throws error in case of failure to do so - might be due to a race condition
 */
export async function updateSocialProof(
  parentId: string,
  logger: Logger,
  updater: (old: SocialProofSelectedSet | null | undefined) => SocialProofUpdate
) {
  // Query the current social proof data
  const getResult = await appsyncClient.graphql({
    query: getSocialProofQuery,
    variables: { parentId }
  });
  logger.info(`Social proof query result: ${JSON.stringify(getResult)}`);

  // Assert that response is of graphql result type and not graphql subscription type
  if (!('data' in getResult)) {
    return;
  }

  if ('errors' in getResult && getResult.errors?.length) {
    throw getResult.errors;
  }

  const socialProof: SocialProofSelectedSet | null =
    getResult.data.getSocialProof;

  const updatedSocialProof = updater(socialProof);
  if (!socialProof) {
    logger.info(`Creating new social proof`);
    // Create new social proof if it doesn't exist
    const createResult = await appsyncClient.graphql({
      query: createSocialProofMutation,
      variables: {
        input: { parentId, ...updatedSocialProof }
      }
    });
    if ('errors' in createResult && createResult.errors?.length) {
      throw createResult.errors;
    }
  } else {
    const newVersion = (socialProof.version ?? 0) + 1;
    logger.info(
      `Updating social proof with ${
        socialProof.version
      } to version ${newVersion} with update ${JSON.stringify(
        updatedSocialProof
      )}`
    );
    // Update existing social proof via application level transaction
    // Select entry with previous option and increment version
    // Update fails if the version was updated in the meanwhile
    const updateResult = await appsyncClient.graphql({
      query: updateSocialProofMutation,
      variables: {
        condition: {
          version: {
            eq: socialProof.version
          }
        },
        input: {
          parentId,
          version: newVersion,
          ...updatedSocialProof
        }
      }
    });

    if ('errors' in updateResult && updateResult.errors?.length) {
      throw updateResult.errors;
    }
  }
}
