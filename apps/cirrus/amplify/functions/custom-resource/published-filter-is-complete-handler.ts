import {
  DescribeFilterCommand,
  PersonalizeClient
} from '@aws-sdk/client-personalize';

import { getParameter } from '@aws-lambda-powertools/parameters/ssm';

import { CustomResourceIsCompleteHandler } from './common-is-complete-handler';
import { CloudFormationCustomResourceEvent } from 'aws-lambda/trigger/cloudformation-custom-resource';
import { FILTER_NAME, FILTER_SSM_PREFIX } from './published-filter-handler';

const { AWS_REGION = 'us-east-1', DATASET_GROUP_ARN = ' ' } = process.env;

const personalizeClient = new PersonalizeClient({
  region: AWS_REGION
});

const physicalResourceId = `${DATASET_GROUP_ARN}-${FILTER_NAME}-IsCompleteHandler`;

function getParamKey(logicalResourceId: string) {
  return `${FILTER_SSM_PREFIX}/${logicalResourceId}`;
}

const callGetStatus = async (
  event: CloudFormationCustomResourceEvent
): Promise<string | null> => {
  const params = {
    filterArn: await getParameter(getParamKey(event.LogicalResourceId))
  };
  const response = await personalizeClient.send(
    new DescribeFilterCommand(params)
  );
  return response?.filter?.status ?? null;
};

export const handler = async (event: CloudFormationCustomResourceEvent) => {
  return await new CustomResourceIsCompleteHandler(
    FILTER_NAME,
    FILTER_SSM_PREFIX,
    physicalResourceId,
    callGetStatus
  ).handle(event);
};
