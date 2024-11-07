import { aws_events as events } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { createEventBus } from '../utils/event-bus-resource';
import {
  attachRulePolicyToQueue,
  createQueueWithDlq
} from '../utils/sqs-resource';
import * as targets from 'aws-cdk-lib/aws-events-targets';

/**
 * A Construct that integrates RevenueCat webhook events with Braze
 * by using AWS EventBridge and SQS.
 */
export class BrazeIntegrationConstruct extends Construct {
  readonly revenueCatToBrazeBus;
  readonly revenueCatToBrazeQueue;
  readonly revenueCatToBrazeRule;

  constructor(scope: Construct) {
    super(scope, 'BrazeIntegration');

    this.revenueCatToBrazeBus = createEventBus(this, 'RevenueCatToBraze');
    this.revenueCatToBrazeQueue = createQueueWithDlq(this, 'RevenueCatToBraze');
    this.revenueCatToBrazeRule = this.createEventBridgeRule();

    attachRulePolicyToQueue(this.revenueCatToBrazeQueue);
  }

  createEventBridgeRule() {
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
          },
          properties: {
            environment: ['SANDBOX']
          }
        }
      },
      targets: [new targets.SqsQueue(this.revenueCatToBrazeQueue)]
    });
  }
}
