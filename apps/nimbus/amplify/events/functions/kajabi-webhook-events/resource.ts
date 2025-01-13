import { defineFunction } from '@aws-amplify/backend';
import * as iam from 'aws-cdk-lib/aws-iam';
import { subscribeLambda } from '../../utils/sqs-resource';
import { Backend } from '../../../backend';
import { KajabiWebhookConstruct } from '../../resources/kajabi-webhook-construct';

// Define Lambda function using Amplify's backend definition
export const kajabiWebhookHandler = defineFunction({
  name: 'kajabiWebhookHandler',
  entry: './handler.ts',
  timeoutSeconds: 20
});

// for enabling the partial failure in the batch processing
const REPORT_BATCH_FAILURE_ITEMS: boolean = true;

/**
 * Sets up Lambda configuration and permissions:
 * - Grants SSM parameter read access
 * - Connects Lambda to Stripe webhook SQS queue
 */
export const configureKajabiWebhookHandler = (
  backend: Backend,
  construct: KajabiWebhookConstruct
) => {
  const lambda = backend.kajabiWebhookHandler.resources.lambda;

  lambda.addToRolePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['ssm:GetParameter', 'ssm:GetParameters'],
      resources: ['*']
    })
  );

  subscribeLambda(lambda, construct.queue, REPORT_BATCH_FAILURE_ITEMS);
};
