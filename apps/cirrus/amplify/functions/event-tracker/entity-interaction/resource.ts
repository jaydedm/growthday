import { defineFunction } from '@aws-amplify/backend';
import * as lambdaEventSources from 'aws-cdk-lib/aws-lambda-event-sources';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Backend } from '../../../backend';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import { EventTracker } from '../../../personalize/types';

export const eventTrackerEntityInteractions = defineFunction({
  name: 'event-tracker-entity-interactions',
  entry: './handler.ts'
});

export function configureEventTrackerEntityInteractions(
  backend: Backend,
  eventTracker: EventTracker,
  queue: sqs.IQueue
) {
  const lambda = backend.eventTrackerEntityInteractions.resources.lambda;

  lambda.addEventSource(
    new lambdaEventSources.SqsEventSource(queue, {
      batchSize: 10
    })
  );

  // Add policy statement for making updates in interaction dataset
  lambda.addToRolePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['personalize:PutEvents'],
      resources: ['*']
    })
  );

  backend.eventTrackerEntityInteractions.addEnvironment(
    'ENTITY_TRACKING_ID',
    eventTracker.trackingId
  );
}
