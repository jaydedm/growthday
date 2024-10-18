import { CloudFormationCustomResourceEvent } from 'aws-lambda/trigger/cloudformation-custom-resource';
import {
  CustomResourceEventHandler,
  CustomResourceEventHandlerResponse
} from './common-handler';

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

const createResponse = {
  resourceArn: 'arn:aws:resourceArn',
  payload: {
    resourceId: 'resource-id'
  }
};

jest.mock('@aws-lambda-powertools/parameters/ssm');
jest.mock('../../utils/parameter-store');

describe('CustomResourceEventHandler', () => {
  it('handles Create event', async () => {
    const createCall = jest.fn();
    createCall.mockResolvedValue(createResponse);

    const eventHandler = createHandler(createCall, jest.fn());

    const result = await eventHandler.handle({
      ...mockEvent,
      RequestType: 'Create'
    });

    expect(result.Status).toEqual('SUCCESS');
    expect(result.Data).toEqual(createResponse.payload);
  });

  it('handles Create event that fails', async () => {
    const createCall = jest.fn();
    createCall.mockRejectedValue(new Error('Failed to create resource'));

    const eventHandler = createHandler(createCall, jest.fn());

    const result = await eventHandler.handle({
      ...mockEvent,
      RequestType: 'Create'
    });

    expect(result.Status).toEqual('FAILED');
    expect(result.Reason).toEqual('Failed to create resource');
  });

  it('handles Update event', async () => {
    const eventHandler = createHandler(jest.fn(), jest.fn());

    const result = await eventHandler.handle({
      ...mockEvent,
      OldResourceProperties: {
        ServiceToken: 'service-token'
      },
      PhysicalResourceId: 'physical-id',
      RequestType: 'Update'
    });

    expect(result.Status).toEqual('SUCCESS');
  });

  it('handles Delete event', async () => {
    const deleteCall = jest.fn();

    const eventHandler = createHandler(jest.fn(), deleteCall);

    const result = await eventHandler.handle({
      ...mockEvent,
      PhysicalResourceId: 'physical-id',
      RequestType: 'Delete'
    });

    expect(result.Status).toEqual('SUCCESS');
  });
});

function createHandler(
  callCreate: () => Promise<CustomResourceEventHandlerResponse | null>,
  callDelete: () => Promise<void>
) {
  return new CustomResourceEventHandler(
    'resourceName',
    'physicalResourceId',
    'ssmParamKey',
    callCreate,
    callDelete
  );
}
