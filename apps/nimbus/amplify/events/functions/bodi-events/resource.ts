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

  subscribeLambda(lambda, construct.queue);
};
