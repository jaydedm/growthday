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
 * A Construct that integrates RevenueCat webhook events with Braze
 * by using AWS EventBridge and SQS.
 */
export class BrazeIntegrationConstruct extends Construct {
  readonly revenueCatToBrazeBus: EventBus;
  readonly revenueCatToBrazeQueue: Queue;
  readonly revenueCatToBrazeRule: Rule;

  constructor(scope: Construct) {
    super(scope, 'BrazeIntegration');

    this.revenueCatToBrazeBus = createEventBus(this, 'RevenueCatToBraze');
    this.revenueCatToBrazeQueue = createQueueWithDlq(this, 'RevenueCatToBraze');
    this.revenueCatToBrazeRule = this.createEventBridgeRule();

    attachRulePolicyToQueue(this.revenueCatToBrazeQueue);
  }

  createEventBridgeRule(): Rule {
    // Define EventBridge Rule
    return new events.Rule(this, 'RevenueCatEventsRule', {
      eventBus: this.revenueCatToBrazeBus,
      eventPattern: {
        source: ['rudderstack'],
        detail: {
          context: {
            integration: {
              name: ['RevenueCat']
            }
          }
        }
      },
      targets: [new targets.SqsQueue(this.revenueCatToBrazeQueue)]
    });
  }
}
