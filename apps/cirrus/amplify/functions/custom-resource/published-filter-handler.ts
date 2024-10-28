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

const {
  AWS_REGION = 'us-east-1',
  CONTEXT_NAME = 'main',
  DATASET_GROUP_ARN = ''
} = process.env;

export const FILTER_NAME = 'PublishedFilter';
export const FILTER_SSM_PREFIX = `/amplify/cirrus/${CONTEXT_NAME}/personalize-filter`;

const personalizeClient = new PersonalizeClient({
  region: AWS_REGION
});

const physicalResourceId = `${DATASET_GROUP_ARN}-${FILTER_NAME}-EventHandler`;

function getParamKey(logicalResourceId: string): string {
  return `${FILTER_SSM_PREFIX}/${logicalResourceId}`;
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

const callDelete = async (
  event: CloudFormationCustomResourceEvent
): Promise<void> => {
  const params = {
    filterArn: await getParameter(getParamKey(event.LogicalResourceId))
  };

  await personalizeClient.send(new DeleteFilterCommand(params));
};

export const handler = (
  event: CloudFormationCustomResourceEvent
): Promise<CloudFormationCustomResourceResponse> => {
  return new CustomResourceEventHandler(
    FILTER_NAME,
    FILTER_SSM_PREFIX,
    physicalResourceId,
    callCreate,
    callDelete
  ).handle(event);
};
