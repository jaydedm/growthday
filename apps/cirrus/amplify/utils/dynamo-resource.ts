import * as iam from 'aws-cdk-lib/aws-iam';
import { Stack } from 'aws-cdk-lib';
import { getResourceNameFromArn } from './resource';
import {
  AwsCustomResource,
  AwsCustomResourcePolicy,
  AwsSdkCall,
  PhysicalResourceId
} from 'aws-cdk-lib/custom-resources';

/**
 * Extracts the DynamoDB table name from the given ARN (Amazon Resource Name),
 * where Dynamo ARN is in the form:
 * arn:aws:dynamodb:us-west-2:1234567890:table/ExampleTable-123
 *
 * @param tableArn - The Amazon Resource Name (ARN) string from which to extract the DynamoDB table name.
 * @return The DynamoDB table name if the ARN references a DynamoDB table, or null if the ARN format is invalid.
 * @throws Error if the ARN format is invalid or does not reference a DynamoDB table.
 */
export function getDynamoTableNameFromArn(tableArn: string): string {
  const arnParts = tableArn.split(':');

  if (arnParts.length < 6) {
    throw new Error(`Invalid ARN format. ${tableArn}`);
  }

  const resource = arnParts[5].split('/');

  if (resource[0] !== 'table') {
    throw new Error(`ARN does not reference a DynamoDB table: ${tableArn}`);
  }

  if (!resource[1]) {
    throw new Error('Table name is empty');
  }

  return resource[1];
}

/**
 * Retrieves the name of the DynamoDB stream associated with the given table ARN.
 *
 * It is a helper function when attaching Dynamo stream as a lambda function source.
 *
 * @param {Stack} stack - The AWS CloudFormation stack where the table exists.
 * @param {string} tableArn - The ARN of the DynamoDB table.
 * @return {string} - The ARN of the DynamoDB stream for the table.
 */
export function getDynamoStreamArnForTable(
  stack: Stack,
  tableArn: string
): string {
  const region = stack.region;
  const tableName = getResourceNameFromArn(tableArn);

  const awsSdkCall: AwsSdkCall = {
    action: 'listStreams',
    service: 'DynamoDBStreams',
    region,
    parameters: {
      TableName: tableName
    },
    physicalResourceId: PhysicalResourceId.of(`${tableName}-ListStreams`)
  };

  const customResource = new AwsCustomResource(
    stack,
    `${tableName}AWSCustomResourceStream`,
    {
      policy: AwsCustomResourcePolicy.fromStatements([
        new iam.PolicyStatement({
          actions: ['dynamodb:*'],
          resources: [tableArn, `${tableArn}/*`]
        })
      ]),
      onCreate: awsSdkCall,
      onUpdate: awsSdkCall
    }
  );

  return customResource.getResponseField('Streams.0.StreamArn');
}
