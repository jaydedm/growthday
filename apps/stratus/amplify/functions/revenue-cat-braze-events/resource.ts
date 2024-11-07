import { defineFunction } from '@aws-amplify/backend';
import { Backend } from '../../backend';
import * as iam from 'aws-cdk-lib/aws-iam';

export const revenueCatBrazeEvents = defineFunction({
  name: 'revenue-cat-braze-events',
  entry: './handler.ts'
});

export const configureRevenueCatBrazeEvents = (backend: Backend) => {
  const lambda = backend.revenueCatBrazeEvents;

  lambda.resources.lambda.addToRolePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['ssm:GetParameter', 'ssm:GetParameters'],
      resources: ['*']
    })
  );
};
