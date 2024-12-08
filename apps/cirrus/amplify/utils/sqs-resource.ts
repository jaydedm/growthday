import { Construct } from 'constructs';
import * as cdk from 'aws-cdk-lib';
import { getResourceNameWithContextPrefix } from './resource';
import { DLQ_RETENTION_DAYS } from '../constants';
import { Queue } from 'aws-cdk-lib/aws-sqs';
import { addBaselineTags } from './tags';

/**
 * Creates dead letter queues for failed message handling.
 */
export function createDeadLetterQueue(scope: Construct, name: string): Queue {
  const queueName = `${name}DLQ`;
  const queue = new Queue(scope, queueName, {
    queueName: getResourceNameWithContextPrefix(queueName),
    retentionPeriod: cdk.Duration.days(DLQ_RETENTION_DAYS)
  });
  addBaselineTags(queue);
  return queue;
}
