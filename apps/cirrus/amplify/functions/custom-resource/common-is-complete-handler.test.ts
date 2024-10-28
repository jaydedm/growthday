import { CloudFormationCustomResourceEvent } from 'aws-lambda/trigger/cloudformation-custom-resource';
import { CustomResourceIsCompleteHandler } from './common-is-complete-handler';

jest.mock('@aws-lambda-powertools/logger');

const mockEvent: CloudFormationCustomResourceEvent = {
  RequestType: 'Create',
  ServiceToken: 'service-token',
  ResponseURL: 'response-url',
  StackId: 'arn:aws:cloudformation:us-east-1:account-id:stack/',
  RequestId: '12345',
  LogicalResourceId: 'logical-id',
  ResourceType: 'AWS::CloudFormation::CustomResource',
  ResourceProperties: {
    ServiceToken: 'service-token'
  }
};

describe('CustomResourceIsCompleteHandler', () => {
  it('handles Create event', async () => {
    const getStatusCall = jest.fn();
    getStatusCall.mockResolvedValue('ACTIVE');

    const eventHandler = createHandler(getStatusCall);

    const result = await eventHandler.handle({
      ...mockEvent,
      RequestType: 'Create'
    });

    expect(result.IsComplete).toBe(true);
  });

  it('handles Create event with status failing', async () => {
    const getStatusCall = jest.fn();
    getStatusCall.mockResolvedValue(new Error('Failed to get status'));

    const eventHandler = createHandler(getStatusCall);

    const result = await eventHandler.handle({
      ...mockEvent,
      RequestType: 'Create'
    });

    expect(result.IsComplete).toBe(false);
  });

  it('handles Update event', async () => {
    const eventHandler = createHandler(jest.fn());

    const result = await eventHandler.handle({
      ...mockEvent,
      OldResourceProperties: {
        ServiceToken: 'service-token'
      },
      PhysicalResourceId: 'physical-id',
      RequestType: 'Update'
    });

    expect(result.IsComplete).toBe(true);
  });

  it('handles Delete event', async () => {
    const getStatusCall = jest.fn();
    getStatusCall.mockRejectedValue(new Error('Resource not found'));

    const eventHandler = createHandler(getStatusCall);

    const result = await eventHandler.handle({
      ...mockEvent,
      PhysicalResourceId: 'physical-id',
      RequestType: 'Delete'
    });

    expect(result.IsComplete).toBe(true);
  });
});

function createHandler(
  callGetStatus: (
    event: CloudFormationCustomResourceEvent | null
  ) => Promise<string | null>
) {
  return new CustomResourceIsCompleteHandler(
    'resourceName',
    'ssmParamKeyPrefix',
    'physicalResourceId',
    callGetStatus
  );
}
