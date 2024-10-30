import { getDynamoTableNameFromArn } from './dynamo-resource';

const TABLE_ARN = 'arn:aws:dynamodb:us-west-1:1234567890:table/DynamoTable-123';

describe('getDynamoTableNameFromArn', () => {
  it('returns table name', () => {
    const result = getDynamoTableNameFromArn(TABLE_ARN);
    expect(result).toBe('DynamoTable-123');
  });

  it('throws error for invalid ARN format', () => {
    const arn = 'invalid:arn:format';
    expect(() => getDynamoTableNameFromArn(arn)).toThrow(
      `Invalid ARN format. ${arn}`
    );
  });

  it('throws error when ARN does not reference a DynamoDB table', () => {
    const arn = 'arn:aws:dynamodb:us-west-2:1234567890:invalid/DynamoTable-123';
    expect(() => getDynamoTableNameFromArn(arn)).toThrow(
      `ARN does not reference a DynamoDB table: ${arn}`
    );
  });

  it('throws error when DynamoDB table name is empty', () => {
    const arn = 'arn:aws:dynamodb:us-west-2:1234567890:table/';
    expect(() => getDynamoTableNameFromArn(arn)).toThrow(`Table name is empty`);
  });
});
