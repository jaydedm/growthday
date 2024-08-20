import { Logger } from '@aws-lambda-powertools/logger';
import {
  CreateRecommenderCommand,
  PersonalizeClient
} from '@aws-sdk/client-personalize';
import { Handler } from 'aws-cdk-lib/aws-lambda';
import { getResourceName } from '../../utils/resource';

const logger = new Logger({
  serviceName: 'RecommenderCreator',
  logLevel: 'INFO'
});

const { AWS_REGION = 'us-east-1', DATASET_GROUP_ARN } = process.env;

const personalize = new PersonalizeClient({
  region: AWS_REGION
});

/**
 * A set of supported recommenders.
 */
const recommenders: Recommenders = {
  BECAUSE_YOU_WATCHED_X: {
    recipeArn: 'arn:aws:personalize:::recipe/aws-vod-because-you-watched-x',
    recommenderName: 'EntityBecauseYouWatchedX'
  },
  MORE_LIKE_X: {
    recipeArn: 'arn:aws:personalize:::recipe/aws-vod-more-like-x',
    recommenderName: 'EntityMoreLikeX'
  },
  MOST_POPULAR: {
    recipeArn: 'arn:aws:personalize:::recipe/aws-vod-most-popular',
    recommenderName: 'EntityMostPopular'
  },
  TRENDING_NOW: {
    recipeArn: 'arn:aws:personalize:::recipe/aws-vod-trending-now',
    recommenderName: 'EntityTrendingNow'
  },
  TOP_PICKS: {
    recipeArn: 'arn:aws:personalize:::recipe/aws-vod-top-picks',
    recommenderName: 'EntityTopPicks'
  }
};

/**
 * A lambda function that creates AWS Personalize recommender.
 *
 * The creation process is async and the result of the operation can be checked
 * via AWS Console in AWS Personalize -> DatasetGroup -> Recommenders.
 */
export const handler: Handler = async (event: CreateRecommenderEvent) => {
  const recommenderType = event.recommenderType;

  logger.info(`Creating recommender: ${recommenderType}`);

  const recommenderConfig = recommenders[recommenderType];

  if (!recommenderConfig) {
    throw new Error(`Invalid recommender type: ${recommenderType}`);
  }

  try {
    const response = await personalize.send(
      new CreateRecommenderCommand({
        name: getResourceName(recommenderConfig.recommenderName),
        recipeArn: recommenderConfig.recipeArn,
        datasetGroupArn: DATASET_GROUP_ARN
      })
    );

    logger.info(`Success, create in progress: ${recommenderType}`);
    logger.info('Check the status in AWS Console');

    return response;
  } catch (error: any) {
    logger.error(`Error while creating recommender: ${recommenderType}`, {
      error
    });
    throw error;
  }
};
