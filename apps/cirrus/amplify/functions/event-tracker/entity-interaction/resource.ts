import { defineFunction } from '@aws-amplify/backend';
import * as lambdaEventSources from 'aws-cdk-lib/aws-lambda-event-sources';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Backend } from '../../../backend';
import { EventTracker } from '../../../personalize/types';
import { EventsConstruct } from '../../../events/events-construct';

export const eventTrackerEntityInteractions = defineFunction({
  name: 'event-tracker-entity-interactions',
  entry: './handler.ts',
  environment: { LOG_LEVEL: 'INFO' }
});

export function configureEventTrackerEntityInteractions(
  backend: Backend,
  eventTracker: EventTracker,
  eventStack: EventsConstruct
) {
  const lambda = backend.eventTrackerEntityInteractions.resources.lambda;
  const entityInteractionTable = eventStack.interactionEventTable;

  lambda.addEventSource(
    new lambdaEventSources.SqsEventSource(eventStack.interactionsQueue, {
      batchSize: 10
    })
  );

  // Add policy for read/write on Dynamo table
  lambda.addToRolePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: [
        'dynamodb:GetItem',
        'dynamodb:PutItem',
        'dynamodb:Query',
        'dynamodb:Scan',
        'dynamodb:UpdateItem'
      ],
      resources: [entityInteractionTable.tableArn]
    })
  );

  // Add policy for making updates in interaction dataset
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

  backend.eventTrackerEntityInteractions.addEnvironment(
    'ENTITY_INTERACTION_TABLE',
    entityInteractionTable.tableName
  );
}
