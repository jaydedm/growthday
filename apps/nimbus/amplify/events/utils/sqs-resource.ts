import * as cdk from 'aws-cdk-lib';
import { Queue } from 'aws-cdk-lib/aws-sqs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { SqsEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';
import { addBaselineTags } from './tags';
import { getResourceNameWithContextPrefix } from './naming';
import { aws_iam as iam } from 'aws-cdk-lib';

const DEFAULT_LAMBDA_BATCH_SIZE = 10;
const DEFAULT_MAX_RECEIVE_COUNT = 5;
const VISIBILITY_TIMEOUT_30_MINS = cdk.Duration.minutes(30);

/**
 * Configures SQS event source mappings between provided queues and
 * Lambda functions with a batch size of 10
 */
export function subscribeLambda(
  lambda: IFunction,
  queue: Queue,
  reportBatchItemFailures: boolean = false,
  batchSize: number = DEFAULT_LAMBDA_BATCH_SIZE
) {
  lambda.addEventSource(
    new SqsEventSource(queue, {
      batchSize,
      reportBatchItemFailures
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
  maxReceiveCount: number = DEFAULT_MAX_RECEIVE_COUNT
): Queue {
  const queueName = `${name}Queue`;
  const queue = new Queue(scope, queueName, {
    queueName: getResourceNameWithContextPrefix(queueName),
    visibilityTimeout: VISIBILITY_TIMEOUT_30_MINS,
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
    retentionPeriod: cdk.Duration.days(14)
  });
  addBaselineTags(queue);
  return queue;
}

/**
 * Attach SQS policy to allow EventBridge to send messages to the queue.
 */
export function attachRulePolicyToQueue(queue: Queue): void {
  const queuePolicy = new iam.PolicyStatement({
    effect: iam.Effect.ALLOW,
    actions: ['sqs:SendMessage'],
    resources: [queue.queueArn],
    principals: [new iam.ServicePrincipal('events.amazonaws.com')]
  });

  queue.addToResourcePolicy(queuePolicy);
}
