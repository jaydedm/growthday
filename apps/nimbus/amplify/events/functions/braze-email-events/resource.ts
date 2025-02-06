import { defineFunction } from '@aws-amplify/backend';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Backend } from '../../../backend';
import { BrazeEmailEventIntegrationConstruct } from '../../resources/braze-email-event-integration-constructs';
import { subscribeLambda } from '../../utils/sqs-resource';

export const brazeEmailEventHandler = defineFunction({
  name: 'brazeEmailEventHandler',
  entry: './handler.ts',
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`, // 24 hours in seconds
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
    RETRY_PERIOD_MS: '10000'
  },
  timeoutSeconds: 120
});

export const configureBrazeEmailEventWebhookHandler = (
  backend: Backend,
  construct: BrazeEmailEventIntegrationConstruct
) => {
  const lambda = backend.brazeEmailEventHandler.resources.lambda;

  lambda.addToRolePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['ssm:GetParameter', 'ssm:GetParameters'],
      resources: ['*']
    })
  );

  subscribeLambda(lambda, construct.queue);
};
