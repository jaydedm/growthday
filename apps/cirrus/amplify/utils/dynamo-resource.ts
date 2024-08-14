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
