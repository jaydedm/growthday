import {
  CustomResourceEventHandler,
  CustomResourceEventHandlerResponse
} from './common-handler';
import {
  CloudFormationCustomResourceEvent,
  CloudFormationCustomResourceResponse
} from 'aws-lambda/trigger/cloudformation-custom-resource';

import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { S3SyncClient } from 's3-sync-client';
import {
  AttributeValue,
  DynamoDBClient,
  ScanCommand,
  ScanCommandInput
} from '@aws-sdk/client-dynamodb';
import { getParameter } from '@aws-lambda-powertools/parameters/ssm';
import { Entity } from '../types';
import { toEntityFromDbItem } from '../dynamodb/mapping';
import { Logger } from '@aws-lambda-powertools/logger';
import { ENTITY_TABLE_SSM_KEY } from '../../constants';
import { getDynamoTableNameFromArn } from '../../utils/dynamo-resource';
import { toTimestamp } from '../../utils/time';

const logger = new Logger({
  serviceName: 'InitialDatasetsHandler',
  logLevel: 'INFO'
});

const {
  AWS_ACCOUNT_ID = '',
  AWS_REGION = 'us-east-1',
  CONTEXT_NAME = 'main',
  DESTINATION_BUCKET = '',
  PERSONALIZE_STACK_NAME = ''
} = process.env;

export const DATASETS_NAME = 'Datasets';
export const DATASETS_SSM_PREFIX = `/amplify/cirrus/${CONTEXT_NAME}/personalize-datasets`;

const dynamoClient = new DynamoDBClient({ region: AWS_REGION });
const s3Client = new S3Client({ region: AWS_REGION });
const { sync } = new S3SyncClient({ client: s3Client });

const physicalResourceId = `${PERSONALIZE_STACK_NAME}-${DATASETS_NAME}-EventHandler`;

const callCreate =
  async (): Promise<CustomResourceEventHandlerResponse | null> => {
    await syncFromSnowflakeBucket();
    await exportItems();

    return {
      resourceArn: '',
      payload: {}
    };
  };

const callDelete = async (
  event: CloudFormationCustomResourceEvent
): Promise<void> => {};

/**
 * Syncs files from Snowflake unload bucket to `cirrus` stack bucket
 * for initial data load. The folders included in sync:
 * - entity-interactions/
 * - user-life-scores/
 */
async function syncFromSnowflakeBucket(): Promise<void> {
  const sourceBucket = `snowflake-unload-${AWS_ACCOUNT_ID}-${AWS_REGION}`;

  logger.info(`Syncing files from Snowflake unload bucket`, {
    sourceBucket,
    destinationBucket: DESTINATION_BUCKET
  });

  const paths = ['entity-interactions', 'user-life-scores'];

  await Promise.all(
    paths.map((it) =>
      sync(`s3://${sourceBucket}/${it}`, `s3://${DESTINATION_BUCKET}/${it}`)
    )
  );
}

/**
 * Exports items from the nimbus `Entity` table uploads them as a CSV to
 * `entity-items/` folder in S3 bucket for initial data load.
 *
 * This function shares the logic with helper export script
 * `helpers/dynamo/items-to-s3.sh`
 */
async function exportItems(): Promise<void> {
  const filterExpression =
    'entityType IN (:course, :lesson, :growRec, :replay) AND publishAt <> :publishAt';

  const expressionAttributeValues: Record<string, AttributeValue> = {
    ':course': { S: 'COURSE' },
    ':lesson': { S: 'COURSE_LESSON' },
    ':growRec': { S: 'GROWTH_REC' },
    ':replay': { S: 'REPLAY' },
    ':publishAt': { S: '' }
  };

  const tableArn = await getParameter(ENTITY_TABLE_SSM_KEY);
  if (!tableArn) {
    logger.error(`No param stored in SSM for: ${ENTITY_TABLE_SSM_KEY}`);
    return;
  }

  const tableName = getDynamoTableNameFromArn(tableArn);
  const projectionExpression = 'id, entityType, title, tags, createdAt';

  const params: ScanCommandInput = {
    TableName: tableName,
    FilterExpression: filterExpression,
    ExpressionAttributeValues: expressionAttributeValues,
    ProjectionExpression: projectionExpression
  };

  logger.info(`Scanning nimbus Entity table`, {
    tableName,
    filterExpression,
    projectionExpression
  });

  try {
    let lastEvaluatedKey = undefined;
    let scanPage = 1;

    const csvLines: string[] = [
      '"item_id","genres","title","tags","published","creation_timestamp"'
    ];

    do {
      const paramsWithIter: ScanCommandInput = {
        ...params,
        ExclusiveStartKey: lastEvaluatedKey
      };

      logger.info(`Scanning page ${scanPage}`);

      const scanResult = await dynamoClient.send(
        new ScanCommand(paramsWithIter)
      );

      if (scanResult.Items) {
        for (const item of scanResult.Items) {
          const entity = toEntityFromDbItem(item);
          if (entity) {
            const csvLine = toCsvLine(entity);
            csvLines.push(csvLine);
          }
        }
      }
      lastEvaluatedKey = scanResult.LastEvaluatedKey;
      scanPage++;
    } while (lastEvaluatedKey);

    logger.info(`Uploading ${csvLines.length - 1} items to S3`);

    await uploadToS3('entity-items/items.csv', csvLines.join('\n'));
  } catch (err: any) {}
}

function toCsvLine(entity: Entity): string {
  return [
    entity.id,
    entity.entityType,
    `"${entity.title}"`,
    entity.tags ? `"${entity.tags}"` : '',
    entity.publishAt ? 'True' : 'False',
    toTimestamp(entity.createdAt)
  ].join(',');
}

async function uploadToS3(key: string, data: string): Promise<void> {
  const putCommand = new PutObjectCommand({
    Bucket: DESTINATION_BUCKET,
    Key: key,
    Body: data,
    ContentType: 'text/csv'
  });
  await s3Client.send(putCommand);
}

export const handler = (
  event: CloudFormationCustomResourceEvent
): Promise<CloudFormationCustomResourceResponse> => {
  return new CustomResourceEventHandler(
    DATASETS_NAME,
    DATASETS_SSM_PREFIX,
    physicalResourceId,
    callCreate,
    callDelete
  ).handle(event);
};
