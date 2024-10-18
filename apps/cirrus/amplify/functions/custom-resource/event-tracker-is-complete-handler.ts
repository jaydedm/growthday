import {
  DescribeEventTrackerCommand,
  PersonalizeClient
} from '@aws-sdk/client-personalize';

import { getParameter } from '@aws-lambda-powertools/parameters/ssm';

import { CustomResourceIsCompleteHandler } from './common-is-complete-handler';
import { CloudFormationCustomResourceEvent } from 'aws-lambda/trigger/cloudformation-custom-resource';

const EVENT_TRACKER_NAME = 'PublicFilter';

const {
  AWS_REGION = 'us-east-1',
  CONTEXT_NAME = 'main',
  DATASET_GROUP_ARN = ''
} = process.env;

const personalizeClient = new PersonalizeClient({
  region: AWS_REGION
});

function getParamKey() {
  return `/amplify/cirrus/${CONTEXT_NAME}/personalize-event-tracker/${EVENT_TRACKER_NAME}`;
}

function getPhysicalResourceId() {
  return `${DATASET_GROUP_ARN}-${EVENT_TRACKER_NAME}-IsCompleteHandler`;
}

const callGetStatus = async (): Promise<string | null> => {
  const params = {
    eventTrackerArn: await getParameter(getParamKey())
  };
  const response = await personalizeClient.send(
    new DescribeEventTrackerCommand(params)
  );
  return response?.eventTracker?.status ?? null;
};

export const handler = async (event: CloudFormationCustomResourceEvent) => {
  return new CustomResourceIsCompleteHandler(
    EVENT_TRACKER_NAME,
    getPhysicalResourceId(),
    getParamKey(),
    callGetStatus
  ).handle(event);
};
