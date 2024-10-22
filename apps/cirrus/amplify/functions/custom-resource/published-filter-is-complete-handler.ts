import {
  DescribeFilterCommand,
  PersonalizeClient
} from '@aws-sdk/client-personalize';

import { getParameter } from '@aws-lambda-powertools/parameters/ssm';

import { CustomResourceIsCompleteHandler } from './common-is-complete-handler';
import { CloudFormationCustomResourceEvent } from 'aws-lambda/trigger/cloudformation-custom-resource';
import { FILTER_NAME } from './published-filter-handler';

const {
  AWS_REGION = 'us-east-1',
  CONTEXT_NAME = 'main',
  DATASET_GROUP_ARN = ' '
} = process.env;

const personalizeClient = new PersonalizeClient({
  region: AWS_REGION
});

function getParamKey() {
  return `/amplify/cirrus/${CONTEXT_NAME}/personalize-filter/${FILTER_NAME}`;
}

function getPhysicalResourceId() {
  return `${DATASET_GROUP_ARN}-${FILTER_NAME}-IsCompleteHandler`;
}

const callGetStatus = async (): Promise<string | null> => {
  const params = {
    filterArn: await getParameter(getParamKey())
  };
  const response = await personalizeClient.send(
    new DescribeFilterCommand(params)
  );
  return response?.filter?.status ?? null;
};

export const handler = async (event: CloudFormationCustomResourceEvent) => {
  return await new CustomResourceIsCompleteHandler(
    FILTER_NAME,
    getPhysicalResourceId(),
    getParamKey(),
    callGetStatus
  ).handle(event);
};
