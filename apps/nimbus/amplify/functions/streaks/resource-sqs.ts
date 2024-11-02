import * as constructs from 'constructs';
import * as cdk from 'aws-cdk-lib';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import { EventBus, Rule } from 'aws-cdk-lib/aws-events';
import { getResourceName } from '../../utils/get-resource-name';

const firstPromoterEventBusName = 'rudderstack-first-promoter';
const firstPromoterDetailType = ['first-promoter-events'];

export class LeaderboardEventResource extends constructs.Construct {
  private readonly id: string;
  readonly stack: cdk.Stack;

  readonly eventBusRule: Rule;
  readonly interactionsQueue: sqs.Queue;

  constructor(scope: constructs.Construct, id: string) {
    super(scope, id);
    this.id = id;
    this.stack = cdk.Stack.of(this);

    // Initialize SQS
    this.interactionsQueue = this.createSqsResources();

    // Initialize event bus
    this.eventBusRule = this.createEventBusRule();
  }

  /**
   * Creates the SQS resources for a queue including DLQ.
   *
   * @returns {sqs.Queue} - The SQS Queue that was created.
   */
  createSqsResources(): sqs.Queue {
    // Define the SQS Dead Letter Queue
    const deadLetterQueue = new sqs.Queue(this, `${this.id}DeadLetterQueue`, {
      queueName: this.createName('DeadLetterQueueInteractions'),
      retentionPeriod: cdk.Duration.days(1)
    });

    // Define the SQS Queue
    return new sqs.Queue(this, `${this.id}Queue`, {
      queueName: this.createName('QueueInteractions'),
      deadLetterQueue: {
        maxReceiveCount: 1,
        queue: deadLetterQueue
      },
      visibilityTimeout: cdk.Duration.seconds(120)
    });
  }

  createEventBusRule(): Rule {
    const firstPromoterEventBus = EventBus.fromEventBusName(
      this,
      `${this.id}FirstPromoterEventBus`,
      firstPromoterEventBusName
    );

    // Create a rule to catch RudderStack events
    return new Rule(this, this.createName('FirstPromoterEvents'), {
      enabled: true,
      eventBus: firstPromoterEventBus,
      eventPattern: {
        source: ['rudderstack'],
        detailType: firstPromoterDetailType,
        detail: {
          event: ['webhook_source_event'],
          type: ['track']
        }
      },
      targets: [new targets.SqsQueue(this.interactionsQueue)]
    });
  }

  // Method to create unique name for services
  createName(serviceName: string) {
    return `${getResourceName(serviceName)}Leaderboard`;
  }
}
