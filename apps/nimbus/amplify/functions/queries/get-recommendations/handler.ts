import { env } from '$amplify/env/get-recommendations';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import {
  GetRecommendationsCommand,
  GetRecommendationsCommandInput,
  GetRecommendationsCommandOutput,
  PersonalizeRuntimeClient,
  PredictedItem
} from '@aws-sdk/client-personalize-runtime';
import { GraphQLResult } from 'aws-amplify/api';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import { compact } from 'lodash';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import { appsyncClient } from '../../utils/appsync-client';
import { getUserAttributes } from '../../utils/cognito';
import { assertAuthValidation } from '../../utils/validations';
import {
  Entity,
  RecommendationResponse,
  RecommendedResult,
  RecommenderType
} from './types';

const logger = new Logger({
  serviceName: 'GetRecommendations',
  logLevel: env.LOG_LEVEL as LogLevel
});

const { AWS_ACCOUNT = '', AWS_REGION = 'us-east-1' } = process.env;
const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');
const personalizeClient = new PersonalizeRuntimeClient({ region: AWS_REGION });
const DEFAULT_NUM_RESULTS = 24;

// Mapping of recommender types to recommender resource names
const recommenderMap: { [key: string]: string } = {
  BECAUSE_YOU_WATCHED_X: 'EntityBecauseYouWatchedX-main',
  MORE_LIKE_X: 'EntityMoreLikeX-main',
  MOST_POPULAR: 'EntityMostPopular-main',
  TRENDING_NOW: 'EntityTrendingNow-main',
  TOP_PICKS: 'EntityTopPicks-main'
};

const recommendersThatRequireItemId: string[] = [
  'BECAUSE_YOU_WATCHED_X',
  'MORE_LIKE_X'
];

const publishedFilterArn = `arn:aws:personalize:${AWS_REGION}:${AWS_ACCOUNT}:filter/PublishedFilter-main`;

/**
 * Lambda handler function for retrieving personalized recommendations for the current user.
 *
 * @param {object} event - The Lambda event object containing input arguments and user identity.
 * @param {string | null} event.arguments.itemId - The ID of the item to base recommendations on (required for certain recommenders).
 * @param {number} [event.arguments.numResults=DEFAULT_NUM_RESULTS] - The number of recommendations to return (optional, defaults to 24).
 * @param {RecommenderType} [event.arguments.recommenderType=RecommenderType.TOP_PICKS] - The type of recommender to use (optional, defaults to 'TOP_PICKS').
 * @param {string[]} [event.arguments.entityTypes=[]] - A list of entity types to filter the recommendations (optional, defaults to an empty array).
 *
 * @returns {Promise<RecommendedResult | null>} - Returns the recommended results or null if an error occurs.
 */
export const handler = async (
  event: any
): Promise<RecommendedResult | null | undefined> => {
  try {
    logger.debug('Processing event: ', JSON.stringify(event));

    const {
      itemId,
      numResults = DEFAULT_NUM_RESULTS,
      recommenderType = RecommenderType.TOP_PICKS,
      entityTypes = []
    } = event.arguments;
    let uuid = event.identity.claims['custom:uuid'];

    if (!uuid) {
      // We don't have a UUID in the identity block so need to go look it up.
      assertAuthValidation(event);
      const { username } = event.identity as AppSyncIdentityCognito;

      logger.debug('Fetching user attributes from Cognito', {
        username,
        userPoolId
      });

      const userAttributes = await getUserAttributes({
        userPoolId,
        username
      });
      logger.debug('userAttributes: ', JSON.stringify(userAttributes));

      uuid = userAttributes['custom:uuid'];
    }
    logger.debug(`Lambda execution started. User UUID: ${uuid}`);

    // Get recommendations
    const recommendationResponse = await getRecommendationsFromPersonalize(
      itemId,
      uuid,
      numResults,
      entityTypes,
      recommenderType
    );

    logger.info(
      `Retrieved ${recommendationResponse?.itemList?.length || 0} recommendations.`
    );

    // If no recommendations, return early
    if (!recommendationResponse.itemList?.length) {
      logger.warn('No recommendations found.');
      return {
        recommendationId: recommendationResponse.recommendationId,
        items: []
      };
    }

    // Fetch entity details for each recommendation
    const items = await fetchEntities(recommendationResponse.itemList);

    return { recommendationId: recommendationResponse.recommendationId, items };
  } catch (error) {
    logger.error('Error in Lambda handler execution:', error as Error);
    throw error;
  }
};

/**
 * Fetches personalized recommendations from AWS Personalize based on user preferences
 * and the specified recommender type.
 *
 * @see https://awscli.amazonaws.com/v2/documentation/api/latest/reference/personalize-runtime/get-recommendations.html
 *
 * @param {string | null} itemId - The item ID to base the recommendations on. Required for recommendersThatRequireItemId.
 * @param {string} uuid - The user's UUID.
 * @param {number} numResults - The number of recommendations to retrieve.
 * @param {string[]} entityTypes - A list of entity types for filtering recommendations.
 * @param {RecommenderType} recommenderType - The type of recommender.
 *
 * @returns {Promise<RecommendationResponse>} A promise that resolves to the recommendation response object,
 * which includes a list of recommended items and a recommendation ID.
 */
async function getRecommendationsFromPersonalize(
  itemId: string | null,
  uuid: string,
  numResults: number,
  entityTypes: string[],
  recommenderType: RecommenderType
): Promise<RecommendationResponse> {
  const recommenderArn = `arn:aws:personalize:${AWS_REGION}:${AWS_ACCOUNT}:recommender/${recommenderMap[recommenderType]}`;

  if (recommendersThatRequireItemId.includes(recommenderType) && !itemId) {
    throw new Error(
      `Item ID is required for recommender type: ${recommenderType}`
    );
  }

  const entityTypeFilter =
    entityTypes && entityTypes.length > 0
      ? entityTypes.map((type) => `"${type}"`).join(',')
      : '"COURSE","COURSE_LESSON","GROWTH_REC","REPLAY"';

  const params: GetRecommendationsCommandInput = {
    numResults,
    filterArn: publishedFilterArn,
    filterValues: { entityType: entityTypeFilter },
    recommenderArn,
    userId: uuid
  };

  try {
    logger.debug('Personalize request params:', JSON.stringify(params));
    const response: GetRecommendationsCommandOutput =
      await personalizeClient.send(new GetRecommendationsCommand(params));

    return {
      itemList: response.itemList || [],
      recommendationId: response.recommendationId
    };
  } catch (error) {
    logger.error(
      'Failed to retrieve recommendations from Personalize:',
      error as Error
    );
    throw new Error('Failed to retrieve recommendations.');
  }
}

/**
 * Fetches the entity details for each recommended item in parallel.
 *
 * @param {PredictedItem[]} itemList - An array of predicted items returned by AWS Personalize, each containing an `itemId`.
 *
 * @returns {Promise<Entity[]>} A promise that resolves to an array of `Entity` objects.
 *
 * @throws Will throw on errors from getEntity()
 */
async function fetchEntities(itemList: PredictedItem[]): Promise<Entity[]> {
  const entities = await Promise.all(
    itemList.map(async (item) => {
      if (!item.itemId) {
        logger.warn(
          'Skipping recommendation with missing itemId:',
          JSON.stringify(item)
        );
        return null;
      }

      try {
        logger.debug(`Fetching entity for itemId: ${item.itemId}`);
        const entity = await getEntity(item.itemId);

        // Check if the entity contains unwanted tags
        if (entity.tags?.includes('ultra') || entity.tags?.includes('chpc')) {
          logger.debug(
            `Excluding entity with itemId "${item.itemId}" due to restricted tags: ${entity.tags}`
          );
          return null;
        }

        return entity;
      } catch (error) {
        logger.error(
          `Failed to fetch entity for itemId "${item.itemId}":`,
          error as Error
        );
        return null;
      }
    })
  );

  // Filter out any null values, keeping only valid Entity objects
  return compact(entities);
}

/**
 * Retrieves an entity using the AppSync client.
 *
 * @param {string} slugId - The unique identifier (slug ID) of the entity to be fetched.
 *
 * @returns {Promise<Entity>} A promise that resolves to the retrieved `Entity` object.
 *
 * @throws Will throw an error from graphQL
 */
async function getEntity(slugId: string): Promise<Entity> {
  const result = (await appsyncClient.graphql({
    query: getEntityQuery,
    variables: { id: slugId }
  })) as GraphQLResult<{ getEntity: Entity }>;

  if (!result.data?.getEntity) {
    throw new Error(`Entity ${slugId} was not found.`);
  }

  return result.data.getEntity;
}

// GraphQL query to fetch entity
export const getEntityQuery = `
query GetEntity($id: ID!) {
  getEntity(id: $id) {
    createdAt
    description
    duration
    enforceEntitlementsAt
    entityType
    id
    images {
      height
      imageType
      url
      width
    }
    liveState
    order
    parentId
    publishAt
    redirectId
    requiredEntitlements
    rootEntityId
    startTime
    tags
    title
    updatedAt
    validUntil
    visibility
  }
}`;
