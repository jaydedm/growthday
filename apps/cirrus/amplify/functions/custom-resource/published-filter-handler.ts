import {
  CreateFilterCommand,
  DeleteFilterCommand,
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

/**
 * Filter expression to exclude unpublished entities.
 *
 * Note: Currently this is the only filter we use. When more filter are added,
 * we can parametrize `createFilter` method.
 */
const FILTER_INCLUDE_PUBLISHED =
  'INCLUDE ItemID WHERE Items.PUBLISHED IN ("True") AND Items.GENRES IN ($entityType)';

export const FILTER_NAME = 'PublishedFilter';

const {
  AWS_REGION = 'us-east-1',
  CONTEXT_NAME = 'main',
  DATASET_GROUP_ARN = ''
} = process.env;

const personalizeClient = new PersonalizeClient({
  region: AWS_REGION
});

function getParamKey() {
  return `/amplify/cirrus/${CONTEXT_NAME}/personalize-filter/${FILTER_NAME}`;
}

function getPhysicalResourceId() {
  return `${DATASET_GROUP_ARN}-${FILTER_NAME}-EventHandler`;
}

const callCreate =
  async (): Promise<CustomResourceEventHandlerResponse | null> => {
    const params = {
      datasetGroupArn: DATASET_GROUP_ARN,
      name: `${FILTER_NAME}-${CONTEXT_NAME}`,
      filterExpression: FILTER_INCLUDE_PUBLISHED
    };
    const response = await personalizeClient.send(
      new CreateFilterCommand(params)
    );
    return response?.filterArn
      ? {
          resourceArn: response.filterArn,
          payload: {
            filterArn: response.filterArn
          }
        }
      : null;
  };

const callDelete = async (): Promise<void> => {
  const params = {
    filterArn: await getParameter(getParamKey())
  };

  await personalizeClient.send(new DeleteFilterCommand(params));
};

export const handler = (
  event: CloudFormationCustomResourceEvent
): Promise<CloudFormationCustomResourceResponse> => {
  return new CustomResourceEventHandler(
    FILTER_NAME,
    getPhysicalResourceId(),
    getParamKey(),
    callCreate,
    callDelete
  ).handle(event);
};
