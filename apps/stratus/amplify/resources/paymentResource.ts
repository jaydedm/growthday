import * as cdk from 'aws-cdk-lib';
import * as events from 'aws-cdk-lib/aws-events';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import { Construct } from 'constructs';
import { getCdkContext } from '../utils/context';
import { addBaselineTags } from '../utils/tags';

/** Interface for configuring Rudderstack integration with the payment webhooks system */
export interface PaymentWebhooksProps {
  rudderstackAccountId?: string;
  rudderstackExternalId?: string;
}

/** Manages EventBus, SQS queues, and event rules for payment webhook processing */
export class PaymentWebhooks extends Construct {
  readonly id: string;
  public readonly eventBus: events.EventBus;
  public readonly stripePaymentQueue: sqs.Queue;
  public readonly applePaymentQueue: sqs.Queue;
  public readonly brazeEventsQueue: sqs.Queue;
  private readonly deadLetterQueues: Map<string, sqs.Queue>;
  readonly stack: cdk.Stack;

  /** Creates the payment webhooks infrastructure including EventBus, queues, and rules */
  constructor(scope: Construct, id: string) {
    super(scope, id);
    this.id = id;
    this.stack = cdk.Stack.of(this);
    this.deadLetterQueues = new Map();

    // Read Rudderstack configuration from SSM Parameter Store
    const rudderstackAccountId = ssm.StringParameter.valueForStringParameter(
      this,
      '/config/stratus/rudderstack.account.id'
    );

    const rudderstackExternalId = ssm.StringParameter.valueForStringParameter(
      this,
      '/config/stratus/rudderstack.external.id'
    );

    this.eventBus = this.createEventBus();

    this.createDeadLetterQueues([
      'StripePayment',
      'ApplePayment',
      'BrazeEvents'
    ]);

    this.stripePaymentQueue = this.createQueue('StripePayment');
    this.applePaymentQueue = this.createQueue('ApplePayment');
    this.brazeEventsQueue = this.createQueue('BrazeEvents');

    addBaselineTags(
      this.stripePaymentQueue,
      this.applePaymentQueue,
      this.brazeEventsQueue
    );

    this.createEventRules();

    this.createRudderstackRole(rudderstackAccountId, rudderstackExternalId);

    this.createEventBusParameter();
  }

  /** Creates an EventBus for handling payment webhook events */
  private createEventBus(): events.EventBus {
    return new events.EventBus(this, `${this.id}EventBus`, {
      eventBusName: this.createName('EventBus')
    });
  }

  /** Creates dead letter queues for failed message handling */
  private createDeadLetterQueues(queueNames: string[]): void {
    queueNames.forEach((name) => {
      const dlq = new sqs.Queue(this, `${this.id}${name}DLQ`, {
        queueName: this.createName(`${name}DLQ`),
        retentionPeriod: cdk.Duration.days(14)
      });
      this.deadLetterQueues.set(name, dlq);
    });
  }

  /** Creates an SQS queue with associated dead letter queue configuration */
  private createQueue(name: string): sqs.Queue {
    const dlq = this.deadLetterQueues.get(name);
    if (!dlq) throw new Error(`DLQ not found for ${name}`);

    return new sqs.Queue(this, `${this.id}${name}Queue`, {
      queueName: this.createName(`${name}Queue`),
      visibilityTimeout: cdk.Duration.minutes(30),
      deadLetterQueue: {
        queue: dlq,
        maxReceiveCount: 5
      }
    });
  }

  /** Sets up EventBridge rules for routing payment events to appropriate queues */
  private createEventRules(): void {
    // Stripe Events Rule
    new events.Rule(this, `${this.id}StripeEventsRule`, {
      eventBus: this.eventBus,
      eventPattern: {
        source: ['rudderstack'],
        detail: {
          properties: {
            type: [
              'customer.subscription.created',
              'checkout.session.completed'
            ]
          }
        }
      },
      targets: [new targets.SqsQueue(this.stripePaymentQueue)]
    });

    // Apple Events Rule
    new events.Rule(this, `${this.id}AppleEventsRule`, {
      eventBus: this.eventBus,
      eventPattern: {
        source: ['rudderstack'],
        detail: {
          properties: {
            environment: ['PROD']
          }
        }
      },
      targets: [new targets.SqsQueue(this.applePaymentQueue)]
    });

    // Braze Events Rule
    new events.Rule(this, `${this.id}BrazeEventsRule`, {
      eventBus: this.eventBus,
      eventPattern: {
        source: ['rudderstack'],
        detail: {
          context: {
            integration: {
              name: ['RevenueCat']
            }
          },
          properties: {
            environment: ['SANDBOX']
          }
        }
      },
      targets: [new targets.SqsQueue(this.brazeEventsQueue)]
    });
  }

  /** Creates an IAM role for Rudderstack to publish events to EventBus */
  private createRudderstackRole(
    accountId: string,
    externalId: string
  ): iam.Role {
    const role = new iam.Role(this, `${this.id}RudderstackRole`, {
      assumedBy: new iam.AccountPrincipal(accountId).withConditions({
        StringEquals: {
          'sts:ExternalId': externalId
        }
      })
    });

    role.addToPolicy(
      new iam.PolicyStatement({
        actions: ['events:PutEvents'],
        resources: [this.eventBus.eventBusArn]
      })
    );

    return role;
  }

  /** Creates an SSM parameter to store the EventBus ARN */
  private createEventBusParameter(): ssm.StringParameter {
    return new ssm.StringParameter(this, `${this.id}EventBusArnParameter`, {
      parameterName: '/stratus/PaymentWebhooksEventBusArn',
      stringValue: this.eventBus.eventBusArn,
      description: 'ARN of the RevenueCat Webhooks EventBus'
    });
  }

  /** Generates a standardized resource name with payment context */
  private createName(serviceName: string): string {
    const context = getCdkContext();
    return `${context.name}${serviceName}Payment`;
  }
}
