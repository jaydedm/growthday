import * as constructs from 'constructs';
import * as cdk from 'aws-cdk-lib';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import { getResourceNameWithContextPrefix } from '../utils/resource';
import { EventBus, Rule } from 'aws-cdk-lib/aws-events';
import { SsmParameterResolver } from '../utils/parameter-store';
import { TableV2 } from 'aws-cdk-lib/aws-dynamodb';
import { createEntityInteractionEventTable } from './data/entity-interaction-table';
import { createDeadLetterQueue } from '../utils/sqs-resource';

/**
 * Event bus is created as a shared resource, defined in `apps/shared/`.
 */
const SSM_KEY_EVENT_BUS = '/shared/event-bus/custom-main';

/**
 * Represents a class that encapsulates event related entities like:
 * - event bus
 * - event bus rules
 * - queues
 * - DLQs for `nimbus` dynamo streams
 *
 * @class EventStack
 */
export class EventStack extends constructs.Construct {
  readonly id: string;
  readonly stack: cdk.Stack;

  readonly dynamoStreamEntityDlq;
  readonly dynamoStreamUserLifescoreDlq;

  readonly eventBusRule: Rule;

  readonly interactionEventTable: TableV2;
  readonly interactionsQueue: sqs.Queue;
  readonly ssmParamResolver: SsmParameterResolver;

  constructor(
    scope: constructs.Construct,
    ssmParamResolver: SsmParameterResolver,
    id: string
  ) {
    super(scope, id);
    this.id = id;
    this.ssmParamResolver = ssmParamResolver;
    this.stack = cdk.Stack.of(this);

    //Initialize Dynamo streams DLQ
    this.dynamoStreamEntityDlq = createDeadLetterQueue(
      this,
      'CirrusDynamoStreamEntity'
    );
    this.dynamoStreamUserLifescoreDlq = createDeadLetterQueue(
      this,
      'CirrusDynamoStreamUserLifescore'
    );

    // Initialize Dynamo tables
    this.interactionEventTable = createEntityInteractionEventTable(this);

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

  createEventBusRule(): Rule {
    const eventBus = EventBus.fromEventBusArn(
      this,
      'CustomMainEventBus',
      cdk.Lazy.string({
        produce: () => this.ssmParamResolver.valueFromLookup(SSM_KEY_EVENT_BUS)
      })
    );

    // Create a rule to catch RudderStack events
    return new Rule(this, 'AllRudderStackEventsRule', {
      enabled: true,
      eventBus: eventBus,
      eventPattern: {
        source: ['rudderstack']
      },
      targets: [new targets.SqsQueue(this.interactionsQueue)]
    });
  }
}
