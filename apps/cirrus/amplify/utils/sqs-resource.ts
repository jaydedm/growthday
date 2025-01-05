import { Queue } from 'aws-cdk-lib/aws-sqs';
import { aws_iam as iam, Duration } from 'aws-cdk-lib';
import { Construct } from 'constructs';

import {
  DLQ_RETENTION_DAYS,
  SQS_MAX_RECEIVE_COUNT,
  SQS_VISIBILITY_TIMEOUT_1_MIN
} from '../constants';
import { getResourceNameWithContextPrefix } from './resource';
import { addBaselineTags } from './tags';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { SqsEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';

const DEFAULT_LAMBDA_BATCH_SIZE = 10;

/**
 * Configures SQS event source mappings between provided queues and
 * Lambda functions with a batch size of 10
 */
export function subscribeLambda(
  lambda: IFunction,
  queue: Queue,
  batchSize: number = DEFAULT_LAMBDA_BATCH_SIZE
) {
  lambda.addEventSource(
    new SqsEventSource(queue, {
      batchSize
    })
  );
}

/** Creates an SQS queue with associated DLQ using by using the same name */
export function createQueueWithDlq(scope: Construct, name: string): Queue {
  return createQueue(scope, name, createDeadLetterQueue(scope, name));
}

/** Creates an SQS queue with associated dead letter queue configuration */
export function createQueue(
  scope: Construct,
  name: string,
  dlq: Queue,
  maxReceiveCount: number = SQS_MAX_RECEIVE_COUNT
): Queue {
  const queueName = `${name}Queue`;
  const queue = new Queue(scope, queueName, {
    queueName: getResourceNameWithContextPrefix(queueName),
    visibilityTimeout: SQS_VISIBILITY_TIMEOUT_1_MIN,
    deadLetterQueue: {
      queue: dlq,
      maxReceiveCount
    }
  });
  addBaselineTags(queue);
  return queue;
}

/** Creates dead letter queues for failed message handling */
export function createDeadLetterQueue(scope: Construct, name: string): Queue {
  const queueName = `${name}DLQ`;
  const queue = new Queue(scope, queueName, {
    queueName: getResourceNameWithContextPrefix(queueName),
    retentionPeriod: DLQ_RETENTION_DAYS
  });
  addBaselineTags(queue);
  return queue;
}

/** Attach SQS policy to allow EventBridge to send messages to the queue */
export function attachRulePolicyToQueue(queue: Queue): void {
  const queuePolicy = new iam.PolicyStatement({
    effect: iam.Effect.ALLOW,
    actions: ['sqs:SendMessage'],
    resources: [queue.queueArn],
    principals: [new iam.ServicePrincipal('events.amazonaws.com')]
  });

  queue.addToResourcePolicy(queuePolicy);
}
