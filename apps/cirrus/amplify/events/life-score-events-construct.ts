import { aws_events as events } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import { EventBus, Rule } from 'aws-cdk-lib/aws-events';
import { Queue } from 'aws-cdk-lib/aws-sqs';
import { createEventBus } from '../utils/event-bus-resource';
import {
  attachRulePolicyToQueue,
  createQueueWithDlq
} from '../utils/sqs-resource';

/**
 * A construct that integrates `lifescore_completed` events from web and mobile,
 * routed via RudderStack, using AWS EventBridge and SQS.
 * These events update the USER dataset in AWS Personalize.
 */
export class LifeScoreEventsConstruct extends Construct {
  readonly eventsBus: EventBus;
  readonly queue: Queue;
  readonly eventsRule: Rule;

  constructor(scope: Construct) {
    super(scope, 'LifeScoreEvents');

    this.eventsBus = createEventBus(this, 'LifeScoreEvents');
    this.queue = createQueueWithDlq(this, 'LifeScoreEvents');
    this.eventsRule = this.createEventBridgeRule();

    attachRulePolicyToQueue(this.queue);
  }

  createEventBridgeRule(): Rule {
    // Define EventBridge Rule
    return new events.Rule(this, 'LifeScoreEventsRule', {
      eventBus: this.eventsBus,
      eventPattern: {
        source: ['rudderstack'],
        detail: {
          event: ['lifescore_completed']
        }
      },
      targets: [new targets.SqsQueue(this.queue)]
    });
  }
}
