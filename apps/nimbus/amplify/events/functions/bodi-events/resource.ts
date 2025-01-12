import { defineFunction } from '@aws-amplify/backend';
import * as iam from 'aws-cdk-lib/aws-iam';
import { subscribeLambda } from '../../utils/sqs-resource';
import { Backend } from '../../../backend';
import { PartnerEventsConstruct } from '../../resources/partner-events-construct';

export const bodiEventHandler = defineFunction({
  name: 'bodiEventHandler',
  entry: './handler.ts',
  timeoutSeconds: 15
});

/**
 * Braze events must be delivered exactly once, as Braze does not deduplicate
 * purchase events. Since processing SYNC_PURCHASE events is done just once at
 * initial load, we do not have comprehensive logic in the lambda
 * to successfully process only a subset of received events.
 * Therefore, we limit the batch size to 1.
 */
const BATCH_SIZE = 1;
const REPORT_BATCH_FAILURE_ITEMS = false;

export const configureBodiEventHandler = (
  backend: Backend,
  construct: PartnerEventsConstruct
) => {
  const lambda = backend.bodiEventHandler.resources.lambda;

  lambda.addToRolePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['ssm:GetParameter', 'ssm:GetParameters'],
      resources: [
        `arn:aws:ssm:${lambda.stack.region}:${lambda.stack.account}:parameter/shared/*`
      ]
    })
  );

  subscribeLambda(
    lambda,
    construct.queue,
    REPORT_BATCH_FAILURE_ITEMS,
    BATCH_SIZE
  );
};
