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
 * A Construct that integrates BODi events routed from API Gateway via
 * RudderStack with RevenueCat, Braze and legacy API service in 2.0
 * by using AWS EventBridge and SQS.
 */
export class PartnerEventsConstruct extends Construct {
  readonly eventsBus: EventBus;
  readonly eventsQueue: Queue;
  readonly eventsRule: Rule;

  constructor(scope: Construct) {
    super(scope, 'PartnerEvents');

    this.eventsBus = createEventBus(this, 'PartnerEvents');
    this.eventsQueue = createQueueWithDlq(this, 'PartnerEvents');
    this.eventsRule = this.createEventBridgeRule();

    attachRulePolicyToQueue(this.eventsQueue);
  }

  createEventBridgeRule(): Rule {
    // Define EventBridge Rule
    return new events.Rule(this, 'PartnerEventsRule', {
      eventBus: this.eventsBus,
      eventPattern: {
        source: ['rudderstack']
      },
      targets: [new targets.SqsQueue(this.eventsQueue)]
    });
  }
}
