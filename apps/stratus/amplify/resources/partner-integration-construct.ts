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
export class PartnerIntegrationConstruct extends Construct {
  readonly partnerEventsBus: EventBus;
  readonly partnerEventsQueue: Queue;
  readonly partnerEventsRule: Rule;

  constructor(scope: Construct) {
    super(scope, 'PartnerIntegration');

    this.partnerEventsBus = createEventBus(this, 'PartnerEvents');
    this.partnerEventsQueue = createQueueWithDlq(this, 'PartnerEvents');
    this.partnerEventsRule = this.createEventBridgeRule();

    attachRulePolicyToQueue(this.partnerEventsQueue);
  }

  createEventBridgeRule(): Rule {
    // Define EventBridge Rule
    return new events.Rule(this, 'PartnerEventsRule', {
      eventBus: this.partnerEventsBus,
      eventPattern: {
        source: ['rudderstack']
      },
      targets: [new targets.SqsQueue(this.partnerEventsQueue)]
    });
  }
}
