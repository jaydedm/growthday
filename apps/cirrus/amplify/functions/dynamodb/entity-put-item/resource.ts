import { defineFunction } from '@aws-amplify/backend';
import { Backend } from '../../../backend';
import { SsmParameterResolver } from '../../../utils/parameter-store';
import { configureDynamoStreamDatasetSyncLambda } from '../common';
import { DatasetType } from '../../types';
import { ENTITY_TABLE_SSM_KEY } from '../../../constants';
import { IQueue } from 'aws-cdk-lib/aws-sqs';

export const dynamoStreamEntityPutItem = defineFunction({
  name: 'dynamo-stream-entity-put-item',
  entry: './handler.ts'
});

export const configureDynamoStreamEntityPutItem = (
  backend: Backend,
  ssmParamResolver: SsmParameterResolver,
  datasetArn: string,
  dlq: IQueue
) => {
  configureDynamoStreamDatasetSyncLambda(
    backend.dynamoStreamEntityPutItem,
    DatasetType.ITEMS,
    'Entity',
    ssmParamResolver.valueFromLookup(ENTITY_TABLE_SSM_KEY),
    datasetArn,
    dlq
  );
};
