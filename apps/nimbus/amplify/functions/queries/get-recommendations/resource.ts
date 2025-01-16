import { defineFunction } from '@aws-amplify/backend';
import { Stack } from 'aws-cdk-lib';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Backend } from '../../../backend';

export const getRecommendationsHandler = defineFunction({
  name: 'get-recommendations',
  entry: './handler.ts',
  runtime: 20,
  memoryMB: 2048,
  environment: {
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    LOG_LEVEL: 'INFO'
  }
});

export const overrideGetRecommendationsHandler = (backend: Backend) => {
  const lambda = backend.getRecommendationsHandler;

  lambda.addEnvironment('AWS_ACCOUNT', Stack.of(backend.data).account);

  lambda.resources.lambda.addToRolePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['personalize:GetRecommendations'],
      resources: ['*']
    })
  );
};
