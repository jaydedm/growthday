import { defineFunction } from '@aws-amplify/backend';
import * as iam from 'aws-cdk-lib/aws-iam';
import { subscribeLambda } from '../../utils/sqs-resource';
import { Queue } from 'aws-cdk-lib/aws-sqs';
import { Backend } from '../../../backend';

export const revenueCatToBrazeHandler = defineFunction({
  name: 'revenueCatToBrazeHandler',
  entry: './handler.ts',
  timeoutSeconds: 15
});

/**
 * Braze events must be delivered exactly once, as Braze does not deduplicate
 * purchase events. Since we do not have comprehensive logic in the lambda
 * to successfully process only a subset of received events,
 * we limit the batch size to 1.
 */
const BATCH_SIZE = 1;
const REPORT_BATCH_FAILURE_ITEMS = false;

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

  subscribeLambda(
    lambda.resources.lambda,
    queue,
    REPORT_BATCH_FAILURE_ITEMS,
    BATCH_SIZE
  );
};
