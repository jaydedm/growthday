import * as constructs from 'constructs';
import * as cdk from 'aws-cdk-lib';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import { EventBus, Rule } from 'aws-cdk-lib/aws-events';
import { getResourceName } from '../../utils/get-resource-name';
import { SsmParameterResolver } from '../utils/parameter-store';

/**
 * Event bus is created as a shared resource, defined in `apps/shared/`.
 */
const SSM_KEY_EVENT_BUS = '/shared/event-bus/custom-main';

export class LeaderboardEventResource extends constructs.Construct {
  private readonly id: string;
  readonly stack: cdk.Stack;

  readonly eventBusRule: Rule;
  readonly interactionsQueue: sqs.Queue;
  readonly ssmParamResolver: SsmParameterResolver;

  constructor(scope: constructs.Construct, id: string) {
    super(scope, id);
    this.id = id;
    this.stack = cdk.Stack.of(this);
    this.ssmParamResolver = new SsmParameterResolver(this.stack);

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
    const eventBusArn = cdk.Lazy.string({
      produce: () => this.ssmParamResolver.valueFromLookup(SSM_KEY_EVENT_BUS)
    });
    const eventBus = EventBus.fromEventBusArn(
      this,
      `${this.id}CustomMainEventBus`,
      eventBusArn
    );

    // Create a rule to catch RudderStack events
    return new Rule(this, this.createName('RudderStackEvents'), {
      enabled: true,
      eventBus,
      eventPattern: {
        source: ['rudderstack'],
        detailType: ['rudderstack-events'],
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
