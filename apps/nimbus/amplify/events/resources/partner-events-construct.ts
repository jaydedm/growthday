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
 *
 * In 2.0 partners (BODi) integrated via API Gateway, where the pipeline was:
 * API Gateway -> API service
 *
 * In 3.0 we had to preserve integration point, and therefore we changed
 * the API Gateway setup:
 * API Gateway -> RudderStack -> AWS EventBus -> SQS -> `bodiEventHandler` lambda
 *
 * Temporarily, the events are forwarded back to 2.0.
 */
export class PartnerEventsConstruct extends Construct {
  readonly eventsBus: EventBus;
  readonly queue: Queue;
  readonly eventsRule: Rule;

  constructor(scope: Construct) {
    super(scope, 'PartnerEvents');

    this.eventsBus = createEventBus(this, 'PartnerEvents');
    this.queue = createQueueWithDlq(this, 'PartnerEvents');
    this.eventsRule = this.createEventBridgeRule();

    attachRulePolicyToQueue(this.queue);
  }

  createEventBridgeRule(): Rule {
    // Define EventBridge Rule
    return new events.Rule(this, 'PartnerEventsRule', {
      eventBus: this.eventsBus,
      eventPattern: {
        source: ['rudderstack'],
        detailType: ['partner-events']
      },
      targets: [new targets.SqsQueue(this.queue)]
    });
  }
}
