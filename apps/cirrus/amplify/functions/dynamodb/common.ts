import { getDynamoStreamArnForTable } from '../../utils/dynamo-resource';
import * as iam from 'aws-cdk-lib/aws-iam';
import { StartingPosition } from 'aws-cdk-lib/aws-lambda';
import { SqsDlq } from 'aws-cdk-lib/aws-lambda-event-sources';
import { DatasetType } from '../types';
import { IQueue } from 'aws-cdk-lib/aws-sqs';

const DEFAULT_BATCH_SIZE = 5;

/**
 * Configures a lambda function that consumes events from Dynamo stream and syncs
 * data to AWS Personalize dataset.
 *
 * @param {any} lambda - The lambda function to configure.
 * @param {DatasetType} datasetType - The type of dataset.
 * @param {string} datasetName - The name of the DynamoDB table.
 * @param {string} tableArn - The ARN of the DynamoDB table.
 * @param {string} datasetArn - The ARN of the dataset.
 * @param {IQueue} dlq - The DLQ to re-drive unprocessed events
 * @param {number} batchSize - The batch size, 10 by default
 */
export function configureDynamoStreamDatasetSyncLambda(
  lambda: any,
  datasetType: DatasetType,
  datasetName: string,
  tableArn: string,
  datasetArn: string,
  dlq: IQueue,
  batchSize: number = DEFAULT_BATCH_SIZE
) {
  const stack = lambda.resources.lambda.stack;
  const tableStreamArn = getDynamoStreamArnForTable(stack, tableArn);

  // Add policy statement for reading DynamoDB streams
  lambda.resources.lambda.addToRolePolicy(
    new iam.PolicyStatement({
      actions: [
        'dynamodb:DescribeStream',
        'dynamodb:GetRecords',
        'dynamodb:GetShardIterator',
        'dynamodb:ListStreams'
      ],
      resources: [tableArn, `${tableArn}/*`]
    })
  );

  // Add policy statement for reading DynamoDB streams
  lambda.resources.lambda.addToRolePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: toActions(datasetType),
      resources: [datasetArn, `${datasetArn}/*`]
    })
  );

  lambda.addEnvironment('DATASET_ARN', datasetArn);

  // Not possible to connect lambda with DynamoStream by
  //
  // ```js
  // lambda.resources.lambda.addEventSource(
  //     new lambdaEventSources.DynamoEventSource(Table.fromTableArn(), {
  //       startingPosition: StartingPosition.LATEST, ...
  // ```
  //
  // Retrieving `Table.fromTableArn()` fails when the table on a different stack.
  lambda.resources.lambda.addEventSourceMapping(
    `${datasetName}EventSourceMapping`,
    {
      eventSourceArn: tableStreamArn,
      startingPosition: StartingPosition.LATEST,
      batchSize,
      bisectBatchOnError: true,
      onFailure: new SqsDlq(dlq),
      retryAttempts: 10
    }
  );
}

function toActions(datasetType: DatasetType): string[] {
  switch (datasetType) {
    case DatasetType.ITEMS:
      return ['personalize:PutItems'];
    case DatasetType.USERS:
      return ['personalize:PutUsers'];
    default:
      return [];
  }
}
