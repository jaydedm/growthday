import type { Backend } from '../../../../backend';
import {
  aws_events,
  aws_events_targets,
  aws_sqs,
  Duration,
  Stack
} from 'aws-cdk-lib';
import { SqsEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { getResourceName } from '../../../../utils/get-resource-name';

export type DailyWebhookEventTriggerOptions = {
  // Unique identifier for the rule and associated resources
  ruleId: string;
  // Defines the event matching criteria for the rule
  eventPattern: aws_events.EventPattern['detail'];
  // Lambda function to be triggered by matching events
  handler: lambda.IFunction;
};

const eventBusName = 'rudderstack-daily-ui';
const eventBusId = 'RudderStackEvents';

function addTriggerForEvent(
  eventStack: Stack,
  ...triggers: DailyWebhookEventTriggerOptions[]
) {
  // Reference the existing EventBus
  const eventBus = aws_events.EventBus.fromEventBusName(
    eventStack,
    eventBusId,
    eventBusName
  );

  for (const trigger of triggers) {
    // Create a Dead Letter Queue for the main queue
    const dlq = new aws_sqs.Queue(
      eventStack,
      `${trigger.ruleId}DeadLetterQueue`,
      {
        queueName: `${getResourceName('DeadLetterQueueInteractions')}${trigger.ruleId}`,
        retentionPeriod: Duration.days(1) // Retain failed messages for 14 days
      }
    );

    // Define the SQS queue
    const queue = new aws_sqs.Queue(eventStack, `${trigger.ruleId}Queue`, {
      queueName: `${getResourceName('QueueInteractions')}${trigger.ruleId}`,
      visibilityTimeout: Duration.seconds(120), // Should be greater than or equal to the Lambda function timeout
      deadLetterQueue: {
        maxReceiveCount: 1,
        queue: dlq
      }
    });

    // Create an EventBridge rule to route events to the SQS queue
    const rule = new aws_events.Rule(eventStack, `${trigger.ruleId}Rule`, {
      eventBus: eventBus,
      eventPattern: {
        source: ['rudderstack'],
        detail: {
          event: ['webhook_source_event'],
          type: ['track'],
          ...trigger.eventPattern
        }
      }
    });

    // Add the SQS queue as a target for the rule
    rule.addTarget(new aws_events_targets.SqsQueue(queue));

    // Configure the Lambda function to be triggered by the SQS queue
    trigger.handler.addEventSource(
      new SqsEventSource(queue, {
        batchSize: 10, // Process 10 messages at a time
        maxBatchingWindow: Duration.seconds(5) // Wait up to 5 seconds to gather a batch
      })
    );
  }
}

export function createDailyWebhookResources(backend: Backend) {
  // Create a new stack for the EventBridge and SQS setup
  const eventStack = backend.createStack('RudderStackDailyEventSource');

  addTriggerForEvent(eventStack, {
    ruleId: 'OnMeetupEnd',
    eventPattern: {
      properties: {
        type: ['meeting.ended']
      }
    },
    handler: backend.onMeetupEndHandler.resources.lambda
  });
}
