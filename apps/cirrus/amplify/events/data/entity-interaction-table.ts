import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import { DEFAULT_TAGS } from '../../utils/tags';
import { TableV2 } from 'aws-cdk-lib/aws-dynamodb';
import { Construct } from 'constructs';
import { uniqueResourceName } from '../../utils/naming';

/**
 * Creates a DynamoDB table that temporarily (TTL) stores interaction events.
 *
 * These events are used as impressions for Entity-interaction dataset.
 */
export function createEntityInteractionEventTable(scope: Construct): TableV2 {
  return new dynamodb.TableV2(scope, 'EntityInteractionTable', {
    billing: dynamodb.Billing.onDemand(),
    partitionKey: {
      name: 'sessionId',
      type: dynamodb.AttributeType.STRING
    },
    sortKey: { name: 'messageId', type: dynamodb.AttributeType.STRING },
    tableName: uniqueResourceName(scope, 'CirrusEntityInteraction'),
    tags: DEFAULT_TAGS,
    timeToLiveAttribute: 'ttl'
  });
}
