import * as events from 'aws-cdk-lib/aws-events';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import { Construct } from 'constructs';
import {
  createEventBus
} from '../utils/event-bus-resource';
import {
  attachRulePolicyToQueue,
  createQueueWithDlq
} from '../utils/sqs-resource';

/** Interface for configuring Rudderstack integration with the payment webhooks system */
export interface PaymentWebhooksProps {
  rudderstackAccountId?: string;
  rudderstackExternalId?: string;
}

/**
 * A Construct that integrates Apple and Stripe webhook events
 * by using AWS EventBridge and SQS.
 */
export class PaymentConstruct extends Construct {
  readonly id: string;

  public readonly eventBus: events.EventBus;

  public readonly applePaymentQueue: sqs.Queue;
  public readonly stripePaymentQueue: sqs.Queue;

  /** Creates the payment webhooks infrastructure including EventBus, queues, and rules */
  constructor(scope: Construct, id: string) {
    super(scope, id);
    this.id = id;

    this.eventBus = createEventBus(this, this.id);

    this.applePaymentQueue = createQueueWithDlq(this, 'ApplePayment');
    this.stripePaymentQueue = createQueueWithDlq(this, 'StripePayment');

    attachRulePolicyToQueue(this.applePaymentQueue);
    attachRulePolicyToQueue(this.stripePaymentQueue);

    this.createEventRules();
  }

  /** Sets up EventBridge rules for routing payment events to appropriate queues */
  private createEventRules(): void {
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
  }
}
