import { defineFunction } from '@aws-amplify/backend';
import { Backend } from '../../../backend';
import * as iam from 'aws-cdk-lib/aws-iam';
import { StartingPosition } from 'aws-cdk-lib/aws-lambda';
import { getDynamoStreamArnForTable } from '../../../utils/dynamo-resource';
import { SsmParameterResolver } from '../../../utils/parameter-store';

export const dynamoStreamEntityPutItem = defineFunction({
  name: 'dynamo-stream-entity-put-item',
  entry: './handler.ts'
});

const SSM_KEY_ENTITY_TABLE = '/amplify/nimbus/main-branch/dynamo-table/Entity';

export const configureDynamoStreamEntityPutItem = (
  backend: Backend,
  ssmParamResolver: SsmParameterResolver,
  datasetArn: string
) => {
  const lambda = backend.dynamoStreamEntityPutItem;
  const stack = lambda.resources.lambda.stack;

  const tableArn = ssmParamResolver.valueFromLookup(SSM_KEY_ENTITY_TABLE);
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
      actions: ['personalize:PutItems'],
      resources: [datasetArn, `${datasetArn}/*`]
    })
  );

  lambda.addEnvironment('DATASET_ARN', datasetArn);

  // Not possible to connect lambda with DynamoStream by
  // ```js
  // lambda.resources.lambda.addEventSource(
  //     new lambdaEventSources.DynamoEventSource(Table.fromTableArn(), {
  //       startingPosition: StartingPosition.LATEST, ...
  // ```
  // Retrieving `Table.fromTableArn()` fails when the table on a different stack.
  lambda.resources.lambda.addEventSourceMapping(
    `EntityEventSourceMappingTableStream`,
    {
      eventSourceArn: tableStreamArn,
      startingPosition: StartingPosition.LATEST,
      batchSize: 5,
      bisectBatchOnError: true,
      retryAttempts: 10
    }
  );
};
