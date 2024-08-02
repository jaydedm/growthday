import { defineFunction } from '@aws-amplify/backend';
import { getResourceName } from '../../utils/resource';
import { Backend } from '../../backend';
import * as iam from 'aws-cdk-lib/aws-iam';

/**
 * Creates a recommender associated with a domain dataset group.
 *
 * It is not possible to create a recommender as a CloudFormation stack resource.
 * A recommender can only be created using the CLI or SDK.
 */
export const recommenderEntityTopPicks = defineFunction({
  name: 'recommender-entity-top-picks',
  entry: './handler.ts',
  environment: {
    DATASET_GROUP_ARN: '',
    RECIPE_ARN: 'arn:aws:personalize:::recipe/aws-vod-top-picks',
    RECIPE_NAME: 'Top picks for you',
    RECOMMENDER_NAME: getResourceName('EntityTopPicks')
  }
});

export const configureRecommenderEntityTopPicks = (
  backend: Backend,
  datasetGroup: string
) => {
  const lambda = backend.recommenderEntityTopPicks;

  lambda.addEnvironment('DATASET_GROUP_ARN', datasetGroup);

  lambda.resources.lambda.addToRolePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['personalize:CreateRecommender'],
      resources: ['*']
    })
  );
};
