import { defineFunction } from '@aws-amplify/backend';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Backend } from '../../../backend';

export const meetupNotificationsHandler = defineFunction({
  name: 'meetupNotificationsHandler',
  entry: './handler.ts',
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`, // 24 hours in seconds
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true'
  },
  memoryMB: 1024,
  timeoutSeconds: 5 * 60
});

export const configureMeetupNotificationsHandler = (backend: Backend) => {
  const lambda = backend.meetupNotificationsHandler.resources.lambda;

  lambda.addToRolePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['ssm:GetParameter', 'ssm:GetParameters'],
      resources: ['*']
    })
  );
};
