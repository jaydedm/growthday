import { Logger } from '@aws-lambda-powertools/logger';
import {
  AttributeValue,
  DescribeTableCommand,
  DynamoDBClient,
  ScanCommand,
  ScanCommandInput
} from '@aws-sdk/client-dynamodb';
import { InvokeCommand, LambdaClient } from '@aws-sdk/client-lambda';
import {
  DictionaryResponseBase,
  IndexName,
  IndicesCreateRequest,
  IndicesIndexSettings,
  IndicesIndexState,
  IndicesIndexStatePrefixedSettings
} from '@opensearch-project/opensearch/api/types';
import { Handler } from 'aws-lambda';
import { Client } from '@opensearch-project/opensearch';
import { AwsSigv4Signer } from '@opensearch-project/opensearch/aws-v3';
import { defaultProvider } from '@aws-sdk/credential-provider-node';
import { DynamoDBRecord } from 'aws-lambda/trigger/dynamodb-stream';
import { v4 } from 'uuid';
import { searchableTableMappings } from '../../../data/schema/searchableTableMappings';

const {
  COLLECTION_NAME = '',
  DYNAMODB_TABLE_NAME = '',
  OPENSEARCH_ENDPOINT = '',
  STREAMING_LAMBDA_ARN = '',
  AWS_REGION = 'us-east-1'
} = process.env;

const SCAN_LIMIT = 300;

const logger = new Logger({
  serviceName: 'UpdateIndex',
  logLevel: 'INFO'
});

type Index = Omit<IndicesIndexState, 'settings'> & {
  settings: IndicesIndexStatePrefixedSettings;
};

const opensearchClient = new Client({
  ...AwsSigv4Signer({
    region: AWS_REGION,
    service: 'aoss',
    getCredentials: () => {
      const credentialsProvider = defaultProvider();
      return credentialsProvider();
    }
  }),
  node: OPENSEARCH_ENDPOINT
});
const lambdaClient = new LambdaClient({ region: AWS_REGION });
const dynamodbClient = new DynamoDBClient({ region: AWS_REGION });

async function getExistingIndexes() {
  try {
    logger.info('Fetching existing indexes from OpenSearch');
    const catIndexResponse = await opensearchClient.cat.indices<
      string,
      unknown
    >();
    const catIndexes = catIndexResponse.body.trim();
    logger.debug('Fetched indexes from OpenSearch cat API', { catIndexes });

    let allIndexes = catIndexes
      .split('\n')
      .map((index) => index.trim().split(' ')[0])
      .filter(Boolean);
    logger.debug('Parsed existing index names', { allIndexes });

    const listIndexesResponse = allIndexes.length
      ? await opensearchClient.indices.get<
          DictionaryResponseBase<IndexName, Index>,
          unknown
        >({ index: allIndexes })
      : { body: {} };
    logger.debug('Fetched detailed index information', { listIndexesResponse });

    const sortedIndexes = Object.values(listIndexesResponse.body).sort(
      (a, b) =>
        +b.settings.index.creation_date! - +a.settings.index.creation_date!
    );
    logger.info('Sorted existing indexes by creation date', { sortedIndexes });
    return sortedIndexes.map((index) => index.settings.index.provided_name!);
  } catch (error) {
    logger.error('Error fetching existing indexes from OpenSearch', { error });
    throw error;
  }
}

async function sleep(timeout: number) {
  logger.info(`Sleeping for ${timeout / 1000} seconds`);
  return new Promise<void>((resolve) => {
    setTimeout(() => {
      logger.info(`Resuming work!`);
      resolve();
    }, timeout);
  });
}

async function createNewIndex(indexName: string) {
  const createIndexInput: IndicesCreateRequest = {
    index: indexName,
    body: {
      settings: {
        number_of_shards: 2,
        number_of_replicas: 0
      } as IndicesIndexSettings,
      mappings: {
        properties: searchableTableMappings[COLLECTION_NAME]
      }
    }
  };

  try {
    logger.info('Creating new index in OpenSearch', {
      indexName,
      createIndexInput
    });
    await opensearchClient.indices.create(createIndexInput as any);
    logger.info('Created new index', { indexName });
  } catch (error) {
    logger.error('Error creating new index', { indexName, error });
    throw error;
  }
}

async function deleteIndexes(indexes: string[]) {
  try {
    if (indexes.length) {
      logger.info('Deleting old indexes', {
        indexes
      });
      await opensearchClient.indices.delete({
        index: indexes
      });
      logger.info('Deleted old indexes', {
        indexes
      });
    }
  } catch (error) {
    logger.error('Error deleting old indexes', {
      indexes,
      error
    });
    throw error;
  }
}

async function updateAlias(
  alias: string,
  indexes: string[],
  indexName: string
) {
  try {
    if (indexes.length) {
      logger.info('Deleting old aliases', {
        alias,
        indexes
      });
      await opensearchClient.indices.deleteAlias({
        index: indexes,
        name: alias
      });
      logger.info('Deleted old aliases', {
        alias,
        indexes
      });
    }
  } catch (error) {
    logger.error('Error removing existing indexes', { alias, error, indexes });
  }

  try {
    logger.info('Updating alias to new index', { alias, indexName });
    await opensearchClient.indices.putAlias({
      index: indexName,
      name: alias
    });
    logger.info('Updated alias to new index', { alias, indexName });
  } catch (error) {
    logger.error('Error updating alias', { alias, indexName, error });
    throw error;
  }
}

function isoToUnixTimestamp(isoString: string): number {
  const date = new Date(isoString);
  return Math.floor(date.getTime() / 1000);
}

async function importDynamoDBItemsToOpenSearch(indexName: string) {
  let reports: (DynamoDBRecord & { indexName: string })[] = [];
  let objectAmount = 0;
  let partSize = 0;

  try {
    logger.info('Starting import of DynamoDB items to OpenSearch');

    const table = await dynamodbClient.send(
      new DescribeTableCommand({ TableName: DYNAMODB_TABLE_NAME })
    );
    logger.debug('Described DynamoDB table', { table });

    const ddbKeysName =
      table.Table?.KeySchema?.map((key) => key.AttributeName!) ?? [];
    logger.debug('DynamoDB table keys', { ddbKeysName });

    let lastEvaluatedKey: Record<string, AttributeValue> | undefined =
      undefined;

    do {
      const commandInput: ScanCommandInput = {
        TableName: DYNAMODB_TABLE_NAME,
        Limit: SCAN_LIMIT
      };
      if (lastEvaluatedKey) {
        commandInput.ExclusiveStartKey = lastEvaluatedKey;
      }
      logger.debug('Scanning DynamoDB table with input', { commandInput });

      const response = await dynamodbClient.send(new ScanCommand(commandInput));
      logger.debug('DynamoDB scan response', { response });

      for (const item of response.Items || []) {
        const ddbKeys = Object.fromEntries(
          Object.entries(item).filter(([key]) => ddbKeysName.includes(key))
        );
        const record: DynamoDBRecord & { indexName: string } = {
          indexName,
          eventID: v4(),
          eventVersion: '1.1',
          eventName: 'MODIFY',
          eventSource: 'aws:dynamodb',
          awsRegion: AWS_REGION,
          dynamodb: {
            ApproximateCreationDateTime: isoToUnixTimestamp(
              item['updatedAt']['S']!
            ),
            Keys: ddbKeys as any,
            NewImage: item as any,
            SequenceNumber: objectAmount.toString().padStart(26, '0'),
            SizeBytes: Buffer.byteLength(JSON.stringify(item)),
            StreamViewType: 'NEW_AND_OLD_IMAGES'
          },
          eventSourceARN: table.Table?.LatestStreamArn
        };

        partSize++;
        objectAmount++;
        reports.push(record);

        logger.debug('Processed DynamoDB item', {
          item,
          partSize,
          objectAmount
        });

        if (partSize >= 100) {
          logger.info('Sending batch of 100 records to OpenSearch Lambda');
          await sendToOpenSearchLambda(reports);
          reports = [];
          partSize = 0;
        }
      }

      lastEvaluatedKey = response.LastEvaluatedKey;
      logger.debug('Updated last evaluated key', { lastEvaluatedKey });
    } while (lastEvaluatedKey);

    if (partSize > 0) {
      logger.info(`Sending remaining ${partSize} records to OpenSearch Lambda`);
      await sendToOpenSearchLambda(reports);
    }

    logger.info(`Imported ${objectAmount} DynamoDB items to OpenSearch`);
  } catch (error) {
    logger.error('Error importing DynamoDB items to OpenSearch', { error });
    throw error;
  }
}

async function sendToOpenSearchLambda(
  items: (DynamoDBRecord & { indexName: string })[]
): Promise<void> {
  try {
    logger.info('Preparing to send records to OpenSearch Lambda', {
      itemCount: items.length
    });
    const recordsData = { Records: items };
    const records = JSON.stringify(recordsData);
    logger.debug('Records to send to Lambda', { records });

    const lambdaResponse = await lambdaClient.send(
      new InvokeCommand({
        FunctionName: STREAMING_LAMBDA_ARN,
        Payload: records
      })
    );
    logger.info('Sent records to OpenSearch Lambda', { lambdaResponse });
  } catch (error) {
    logger.error('Error sending records to OpenSearch Lambda', { error });
    throw error;
  }
}

export const handler: Handler = async () => {
  if (
    !DYNAMODB_TABLE_NAME ||
    !OPENSEARCH_ENDPOINT ||
    !COLLECTION_NAME ||
    !STREAMING_LAMBDA_ARN
  ) {
    logger.error('Required environment variables are not defined', {
      DYNAMODB_TABLE_NAME,
      OPENSEARCH_ENDPOINT,
      COLLECTION_NAME,
      STREAMING_LAMBDA_ARN
    });
    throw new Error(
      `Missing environment variables. Ensure the following are defined:
    DYNAMODB_TABLE_NAME: ${DYNAMODB_TABLE_NAME},
    OPENSEARCH_ENDPOINT: ${OPENSEARCH_ENDPOINT},
    COLLECTION_NAME: ${COLLECTION_NAME},
    STREAMING_LAMBDA_ARN: ${STREAMING_LAMBDA_ARN}`
    );
  }

  try {
    logger.info('Starting index update process');
    let version = 1;
    let indexes = await getExistingIndexes();
    logger.info('Fetched existing indexes', { indexes });

    let [latestIndex, ...oldIndexes] = indexes;

    if (latestIndex) {
      version += +(latestIndex.split('-')[1] || 0);
    }

    const alias = (COLLECTION_NAME as string).toLowerCase();
    const indexName = `${alias}-${version}`;

    logger.info('Calculated new index version', { version, alias, indexName });

    await createNewIndex(indexName);

    await sleep(10_000);

    await importDynamoDBItemsToOpenSearch(indexName);

    await sleep(10_000);

    /* backward compatibility start */
    const isIndexAsAlias = indexes.some((oldIndex) => oldIndex === alias);
    if (isIndexAsAlias) {
      await deleteIndexes([alias]);
      indexes = indexes.filter((index) => index !== alias);
      oldIndexes = oldIndexes.filter((index) => index !== alias);
    }
    /* backward compatibility end */

    await updateAlias(alias, indexes, indexName);

    if (oldIndexes.length) {
      await deleteIndexes(oldIndexes);
    }

    logger.info('Execution completed successfully');
  } catch (error) {
    logger.error('Error executing indexing process', { error });
    throw error;
  }
};
