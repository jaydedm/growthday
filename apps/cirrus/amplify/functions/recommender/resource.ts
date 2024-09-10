import { defineFunction } from '@aws-amplify/backend';
import { Backend } from '../../backend';
import * as iam from 'aws-cdk-lib/aws-iam';
import { getCdkContext } from '../../utils/context';

/**
 * A lambda that creates a recommender by provided recommender type:
 * - BECAUSE_YOU_WATCHED_X
 * - MORE_LIKE_X
 * - MOST_POPULAR
 * - TRENDING_NOW
 * - TOP_PICKS
 *
 *  The input payload
 * ```json
 * {
 *   "recommenderType": "TOP_PICKS"
 * }
 * ```
 *
 * It is not possible to create a recommender as a CloudFormation stack resource.
 * A recommender can only be created using the CLI or SDK.
 */
export const recommenderCreator = defineFunction({
  name: 'recommender-creator',
  entry: './handler.ts',
  environment: {
    DATASET_GROUP_ARN: ''
  }
});

export const configureRecommenderCreator = (
  backend: Backend,
  datasetGroup: string
) => {
  const lambda = backend.recommenderCreator;

  lambda.addEnvironment('CONTEXT_NAME', getCdkContext().name);
  lambda.addEnvironment('DATASET_GROUP_ARN', datasetGroup);

  lambda.resources.lambda.addToRolePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['personalize:CreateRecommender'],
      resources: ['*']
    })
  );
};
