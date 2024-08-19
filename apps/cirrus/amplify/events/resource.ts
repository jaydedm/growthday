import * as constructs from 'constructs';
import * as cdk from 'aws-cdk-lib';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import {
  getResourceName,
  getResourceNameWithContextPrefix
} from '../utils/resource';
import { EventBus, IEventBus, Rule } from 'aws-cdk-lib/aws-events';

/**
 * Represents a class that encapsulates event related entities like:
 * - event bus
 * - event bus rules
 * - queues, etc.
 *
 * @class EventResources
 */
export class EventResources extends constructs.Construct {
  readonly id: string;
  readonly stack: cdk.Stack;

  readonly eventBus: IEventBus;
  readonly interactionsQueue: sqs.Queue;

  constructor(scope: constructs.Construct, id: string) {
    super(scope, id);
    this.id = id;
    this.stack = cdk.Stack.of(this);

    // Initialize event bus
    this.eventBus = this.createEventBus();

    // Initialize SQS
    this.interactionsQueue = this.createSqsResources();
  }

  createEventBus(): IEventBus {
    const eventBus = new EventBus(
      this.stack,
      getResourceName('CirrusEventBus'),
      {
        eventBusName: getResourceName('cirrus')
      }
    );

    // Create a rule to catch all events
    new Rule(this, getResourceName('CatchAllRule'), {
      eventBus: eventBus,
      eventPattern: {
        source: ['app']
      }
    });

    return eventBus;
  }

  /**
   * Creates the SQS resources for a queue including DLQ.
   *
   * @returns {sqs.Queue} - The SQS Queue that was created.
   */
  createSqsResources(): sqs.Queue {
    // Define the SQS Dead Letter Queue
    const deadLetterQueue = new sqs.Queue(this, `${this.id}DeadLetterQueue`, {
      queueName: getResourceNameWithContextPrefix(
        'DeadLetterQueueInteractions'
      ),
      retentionPeriod: cdk.Duration.days(1)
    });

    // Define the SQS Queue
    return new sqs.Queue(this, `${this.id}Queue`, {
      queueName: getResourceNameWithContextPrefix('QueueInteractions'),
      deadLetterQueue: {
        maxReceiveCount: 1,
        queue: deadLetterQueue
      }
    });
  }
}
