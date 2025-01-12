import { defineFunction } from '@aws-amplify/backend';
import * as iam from 'aws-cdk-lib/aws-iam';
import { subscribeLambda } from '../../utils/sqs-resource';
import { Backend } from '../../../backend';
import { StripeWebhookConstruct } from '../../resources/stripe-webhook-construct';

export const stripeWebhookHandler = defineFunction({
  name: 'stripeWebhookHandler',
  entry: './handler.ts',
  timeoutSeconds: 15
});

// for enabling the partial failure in the batch processing
const REPORT_BATCH_FAILURE_ITEMS: boolean = true;

export const configureStripeWebhookHandler = (
  backend: Backend,
  construct: StripeWebhookConstruct
) => {
  const lambda = backend.stripeWebhookHandler.resources.lambda;

  lambda.addToRolePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['ssm:GetParameter', 'ssm:GetParameters'],
      resources: ['*']
    })
  );

  subscribeLambda(lambda, construct.queue, REPORT_BATCH_FAILURE_ITEMS);
};
