import { aws_events as events } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { createEventBus } from '../utils/event-bus-resource';
import {
  attachRulePolicyToQueue,
  createQueueWithDlq
} from '../utils/sqs-resource';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import { EventBus, Rule } from 'aws-cdk-lib/aws-events';
import { Queue } from 'aws-cdk-lib/aws-sqs';

/**
 * A Construct that integrates Stripe webhook events with RevenueCat
 * and Braze by using AWS EventBridge and SQS.
 */
export class StripeWebhookConstruct extends Construct {
  readonly eventBus: EventBus;
  readonly queue: Queue;
  readonly eventRule: Rule;

  constructor(scope: Construct) {
    super(scope, 'StripeWebhook');

    this.eventBus = createEventBus(this, 'StripeWebhook');
    this.queue = createQueueWithDlq(this, 'StripeWebhook');
    this.eventRule = this.createEventBridgeRule();

    attachRulePolicyToQueue(this.queue);
  }

  createEventBridgeRule(): Rule {
    // Define EventBridge Rule
    return new events.Rule(this, 'StripeWebhookRule', {
      eventBus: this.eventBus,
      eventPattern: {
        source: ['rudderstack']
      },
      targets: [new targets.SqsQueue(this.queue)]
    });
  }
}
