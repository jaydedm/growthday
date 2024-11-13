import { defineFunction } from '@aws-amplify/backend';
import { Backend } from '../../backend';
import * as iam from 'aws-cdk-lib/aws-iam';
import { subscribeLambda } from '../../utils/sqs-resource';
import { Queue } from 'aws-cdk-lib/aws-sqs';

export const revenueCatToBrazeHandler = defineFunction({
  name: 'revenueCatToBrazeHandler',
  entry: './handler.ts'
});

export const configureRevenueCatBrazeEvents = (
  backend: Backend,
  queue: Queue
) => {
  const lambda = backend.revenueCatToBrazeHandler;

  lambda.resources.lambda.addToRolePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['ssm:GetParameter', 'ssm:GetParameters'],
      resources: ['*']
    })
  );

  subscribeLambda(lambda.resources.lambda, queue);
};
