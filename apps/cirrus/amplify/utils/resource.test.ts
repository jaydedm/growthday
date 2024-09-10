import {
  getResourceName,
  getResourceNameFromArn,
  getResourceNameWithAccountSuffix,
  getResourceNameWithContextPrefix
} from './resource';
import { Stack } from 'aws-cdk-lib';

const originalEnv = process.env;

describe('resource naming', () => {
  beforeEach(() => {
    jest.resetModules();
    mockContext();
  });

  describe('getResourceName', () => {
    it('should provide stack unique name', async () => {
      expect(getResourceName('TestResource')).toBe('TestResource-branch');
    });
  });

  describe('getResourceNameWithContextPrefix', () => {
    it('should provide stack unique name', async () => {
      expect(getResourceNameWithContextPrefix('TestResource')).toBe(
        'branchTestResource'
      );
    });
  });

  describe('getResourceNameWithAccountSuffix', () => {
    const mockStack: Stack = {
      account: 'accountId',
      region: 'region'
    } as Stack;

    it('should provide stack unique name', async () => {
      expect(getResourceNameWithAccountSuffix('TestResource', mockStack)).toBe(
        'TestResource-accountId-region'
      );
    });
  });

  describe('getResourceNameFromArn', () => {
    it('should retrieve name from ARN', async () => {
      const arn = 'arn:aws:dynamodb:us-east-1:12345:table/Entity-dynamo-NONE';
      expect(getResourceNameFromArn(arn)).toBe('Entity-dynamo-NONE');
    });
  });

  afterEach(() => {
    process.env = originalEnv;
  });
});

function mockContext() {
  process.env = {
    ...originalEnv,
    CDK_CONTEXT_JSON: JSON.stringify({
      'amplify-backend-namespace': 'amplify-app-id',
      'amplify-backend-name': 'branch',
      'amplify-backend-type': 'type-test'
    })
  };
}
