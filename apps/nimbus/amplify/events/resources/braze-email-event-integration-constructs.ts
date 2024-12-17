import { aws_events as events } from 'aws-cdk-lib';
import { EventBus, Rule } from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import { Queue } from 'aws-cdk-lib/aws-sqs';
import { Construct } from 'constructs';
import { createEventBus } from '../utils/event-bus-resource';
import {
  attachRulePolicyToQueue,
  createQueueWithDlq
} from '../utils/sqs-resource';

/**
 * A Construct that integrates Typeform and Paperform events with Braze
 * Braze integration for email events requires a lookup to determine if the user
 * already exists in Braze before sending the event.
 */
export class BrazeEmailEventIntegrationConstruct extends Construct {
  readonly eventBus: EventBus;
  readonly queue: Queue;
  readonly eventRule: Rule;

  constructor(scope: Construct) {
    super(scope, 'BrazeEmailEvent');

    this.eventBus = createEventBus(this, 'BrazeEmailEvent');
    this.queue = createQueueWithDlq(this, 'BrazeEmailEvent');
    this.eventRule = this.createEventBridgeRule();

    attachRulePolicyToQueue(this.queue);
  }

  createEventBridgeRule(): Rule {
    // Define EventBridge Rule
    return new events.Rule(this, 'BrazeEmailEventRule', {
      eventBus: this.eventBus,
      eventPattern: {
        source: ['rudderstack']
      },
      targets: [new targets.SqsQueue(this.queue)]
    });
  }
}
