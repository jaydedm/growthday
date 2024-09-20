import { defineFunction } from '@aws-amplify/backend';
import { Backend } from '../../../backend';
import { SsmParameterResolver } from '../../../utils/parameter-store';
import { configureDynamoStreamDatasetSyncLambda } from '../common';
import { DatasetType } from '../../types';
import { LIMIT_DATASET_PUT_ITEMS } from '../../../constants';

export const dynamoStreamEntityPutItem = defineFunction({
  name: 'dynamo-stream-entity-put-item',
  entry: './handler.ts'
});

const SSM_KEY_ENTITY_TABLE = '/amplify/nimbus/main-branch/dynamo-table/Entity';

export const configureDynamoStreamEntityPutItem = (
  backend: Backend,
  ssmParamResolver: SsmParameterResolver,
  datasetArn: string
) => {
  configureDynamoStreamDatasetSyncLambda(
    backend.dynamoStreamEntityPutItem,
    DatasetType.ITEMS,
    'Entity',
    ssmParamResolver.valueFromLookup(SSM_KEY_ENTITY_TABLE),
    datasetArn,
    LIMIT_DATASET_PUT_ITEMS
  );
};
