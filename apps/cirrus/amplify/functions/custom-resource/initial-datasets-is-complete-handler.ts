import { CustomResourceIsCompleteHandler } from './common-is-complete-handler';
import { CloudFormationCustomResourceEvent } from 'aws-lambda/trigger/cloudformation-custom-resource';
import { DATASETS_NAME, DATASETS_SSM_PREFIX } from './initial-datasets-handler';

const { PERSONALIZE_STACK_NAME = '' } = process.env;

const physicalResourceId = `${PERSONALIZE_STACK_NAME}-${DATASETS_NAME}-IsCompleteHandler`;

const callGetStatus = async (
  event: CloudFormationCustomResourceEvent
): Promise<string | null> => {
  switch (event.RequestType) {
    case 'Create':
    case 'Update':
      return 'ACTIVE';
    case 'Delete':
      return null;
  }
};

export const handler = async (event: CloudFormationCustomResourceEvent) => {
  return new CustomResourceIsCompleteHandler(
    DATASETS_NAME,
    DATASETS_SSM_PREFIX,
    physicalResourceId,
    callGetStatus
  ).handle(event);
};
