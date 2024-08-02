import { Logger } from '@aws-lambda-powertools/logger';
import {
  CreateRecommenderCommand,
  PersonalizeClient
} from '@aws-sdk/client-personalize';
import { Handler } from 'aws-cdk-lib/aws-lambda';

const logger = new Logger({
  serviceName: 'PersonaliseRecommenderCreator',
  logLevel: 'INFO'
});

const {
  AWS_REGION = 'us-east-1',
  DATASET_GROUP_ARN,
  RECIPE_ARN,
  RECIPE_NAME,
  RECOMMENDER_NAME
} = process.env;

const personalize = new PersonalizeClient({
  region: AWS_REGION
});

/**
 * A lambda function that creates AWS Personalize recommender.
 *
 * The creation process is async and the result of the operation can be checked
 * via AWS Console in AWS Personalize -> DatasetGroup -> Recommenders.
 */
export const handler: Handler = async () => {
  logger.info(`Creating recommender: ${RECIPE_NAME}`);
  try {
    const response = await personalize.send(
      new CreateRecommenderCommand({
        name: RECOMMENDER_NAME,
        recipeArn: RECIPE_ARN,
        datasetGroupArn: DATASET_GROUP_ARN
      })
    );
    logger.info(`Success, create in progress: ${RECIPE_NAME}`);
    logger.info('Check the status in AWS Console');
    return response; // For unit tests.
  } catch (error) {
    logger.error(`Error while creating recommender: ${RECIPE_NAME}`, {
      error
    });
  }
};
