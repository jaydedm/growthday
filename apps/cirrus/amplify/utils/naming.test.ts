import { nameUniquePerStack } from './naming';
import { Stack } from 'aws-cdk-lib';

describe('nameUniquePerStack', () => {
  it.each([
    {
      stackName: 'amplify-cirrus-374273b509-15N1KSUS30R5W',
      expected: 'resource-name-15N1KSUS30R5W'
    },
    {
      stackName: 'amplify15N1KSUS30R5W',
      expected: 'resource-name-amplify15N1KSUS30R5W'
    },
    {
      stackName: 'amplify-cirrus-374273b509-',
      expected: 'resource-name-amplify-cirrus-374273b509-'
    }
  ])('returns unique stack name suffix', ({ stackName, expected }) => {
    const mockStack: Stack = {
      stackName
    } as Stack;

    const uniqueSuffix = nameUniquePerStack(mockStack, 'resource-name');
    expect(uniqueSuffix).toBe(expected);
  });
});
