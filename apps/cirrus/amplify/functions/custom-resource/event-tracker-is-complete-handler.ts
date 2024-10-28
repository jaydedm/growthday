import {
  DescribeEventTrackerCommand,
  PersonalizeClient
} from '@aws-sdk/client-personalize';

import { getParameter } from '@aws-lambda-powertools/parameters/ssm';

import { CustomResourceIsCompleteHandler } from './common-is-complete-handler';
import { CloudFormationCustomResourceEvent } from 'aws-lambda/trigger/cloudformation-custom-resource';
import {
  EVENT_TRACKER_NAME,
  EVENT_TRACKER_SSM_PREFIX
} from './event-tracker-handler';

const { AWS_REGION = 'us-east-1', DATASET_GROUP_ARN = '' } = process.env;

const personalizeClient = new PersonalizeClient({
  region: AWS_REGION
});

const physicalResourceId = `${DATASET_GROUP_ARN}-${EVENT_TRACKER_NAME}-IsCompleteHandler`;

function getParamKey(logicalResourceId: string): string {
  return `${EVENT_TRACKER_SSM_PREFIX}/${logicalResourceId}`;
}

const callGetStatus = async (
  event: CloudFormationCustomResourceEvent
): Promise<string | null> => {
  const params = {
    eventTrackerArn: await getParameter(getParamKey(event.LogicalResourceId))
  };
  const response = await personalizeClient.send(
    new DescribeEventTrackerCommand(params)
  );
  return response?.eventTracker?.status ?? null;
};

export const handler = async (event: CloudFormationCustomResourceEvent) => {
  return new CustomResourceIsCompleteHandler(
    EVENT_TRACKER_NAME,
    EVENT_TRACKER_SSM_PREFIX,
    physicalResourceId,
    callGetStatus
  ).handle(event);
};
