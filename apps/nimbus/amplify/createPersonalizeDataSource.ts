import type { Backend } from './backend';
import { Stack } from 'aws-cdk-lib';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';

/**
 * Creates HTTP data source that connects AppSync with AWS Personalize runtime.
 * It is aimed for custom (pipeline) JS resolvers.
 *
 * The implementation is inspired by AWS Rekognition
 * @see {@link
 *  https://docs.amplify.aws/javascript/build-a-backend/data/custom-business-logic/connect-amazon-rekognition/
 *  | Custom Amazon Rekognition resolver}
 *
 * @param {Backend} backend - The backend object.
 *
 * @return {void}
 */
export function createPersonalizeDataSource(backend: Backend): void {
  if (!backend?.data) {
    throw new Error('Backend data is not initialized');
  }

  const stack = Stack.of(backend.data);

  // Set environment variables for AppSync resolvers
  backend.data.resources.cfnResources.cfnGraphqlApi.environmentVariables = {
    ACCOUNT: stack.account,
    REGION: stack.region
  };

  const recommenderHttpDataSource = backend.data.addHttpDataSource(
    'PersonalizeHttpDataSource',
    `https://personalize-runtime.${stack.region}.amazonaws.com`,
    {
      description: 'Personalize Data Source',
      authorizationConfig: {
        signingRegion: stack.region,
        signingServiceName: 'personalize'
      }
    }
  );
  recommenderHttpDataSource.grantPrincipal.addToPrincipalPolicy(
    new PolicyStatement({
      actions: ['personalize:GetRecommendations'],
      resources: [
        `arn:aws:personalize:${stack.region}:${stack.account}:recommender/*`
      ]
    })
  );
}
