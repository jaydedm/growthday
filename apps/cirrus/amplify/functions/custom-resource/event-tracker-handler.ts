import {
  CreateEventTrackerCommand,
  DeleteEventTrackerCommand,
  PersonalizeClient
} from '@aws-sdk/client-personalize';

import { getParameter } from '@aws-lambda-powertools/parameters/ssm';

import {
  CustomResourceEventHandler,
  CustomResourceEventHandlerResponse
} from './common-handler';
import {
  CloudFormationCustomResourceEvent,
  CloudFormationCustomResourceResponse
} from 'aws-lambda/trigger/cloudformation-custom-resource';

const {
  AWS_REGION = 'us-east-1',
  CONTEXT_NAME = 'main',
  DATASET_GROUP_ARN = ' '
} = process.env;

export const EVENT_TRACKER_NAME = 'EntityEventTracker';
export const EVENT_TRACKER_SSM_PREFIX = `/amplify/cirrus/${CONTEXT_NAME}/personalize-event-tracker`;

const personalizeClient = new PersonalizeClient({
  region: AWS_REGION
});

const physicalResourceId = `${DATASET_GROUP_ARN}-${EVENT_TRACKER_NAME}-EventHandler`;

function getParamKey(logicalResourceId: string): string {
  return `${EVENT_TRACKER_SSM_PREFIX}/${logicalResourceId}`;
}

const callCreate =
  async (): Promise<CustomResourceEventHandlerResponse | null> => {
    const params = {
      datasetGroupArn: DATASET_GROUP_ARN,
      name: `${EVENT_TRACKER_NAME}-${CONTEXT_NAME}`
    };
    const response = await personalizeClient.send(
      new CreateEventTrackerCommand(params)
    );
    return response?.eventTrackerArn
      ? {
          resourceArn: response.eventTrackerArn,
          payload: {
            eventTrackerArn: response.eventTrackerArn,
            trackingId: response.trackingId
          }
        }
      : null;
  };

const callDelete = async (
  event: CloudFormationCustomResourceEvent
): Promise<void> => {
  const params = {
    eventTrackerArn: await getParameter(getParamKey(event.LogicalResourceId))
  };

  await personalizeClient.send(new DeleteEventTrackerCommand(params));
};

export const handler = (
  event: CloudFormationCustomResourceEvent
): Promise<CloudFormationCustomResourceResponse> => {
  return new CustomResourceEventHandler(
    EVENT_TRACKER_NAME,
    EVENT_TRACKER_SSM_PREFIX,
    physicalResourceId,
    callCreate,
    callDelete
  ).handle(event);
};
