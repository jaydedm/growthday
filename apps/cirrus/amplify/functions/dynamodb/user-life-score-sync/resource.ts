import { defineFunction } from '@aws-amplify/backend';
import { Backend } from '../../../backend';
import { SsmParameterResolver } from '../../../utils/parameter-store';
import { configureDynamoStreamDatasetSyncLambda } from '../common';
import { DatasetType } from '../../types';
import { IQueue } from 'aws-cdk-lib/aws-sqs';

export const dynamoStreamUserLifescoreSync = defineFunction({
  name: 'dynamo-stream-user-lifescore-sync',
  entry: './handler.ts'
});

const SSM_KEY_DAILY_LIFESCORE_TABLE: string =
  '/amplify/nimbus/main-branch/dynamo-table/DailyLifescore';

export const configureDynamoStreamUserLifescoreSync = (
  backend: Backend,
  ssmParamResolver: SsmParameterResolver,
  datasetArn: string,
  dlq: IQueue
) => {
  configureDynamoStreamDatasetSyncLambda(
    backend.dynamoStreamUserLifescoreSync,
    DatasetType.USERS,
    'UserLifescore',
    ssmParamResolver.valueFromLookup(SSM_KEY_DAILY_LIFESCORE_TABLE),
    datasetArn,
    dlq
  );
};
