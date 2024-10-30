import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import { DEFAULT_TAGS } from '../../utils/tags';
import { TableV2 } from 'aws-cdk-lib/aws-dynamodb';
import { Construct } from 'constructs';
import { uniqueResourceName } from '../../utils/naming';
import { RemovalPolicy } from 'aws-cdk-lib';

/**
 * Creates a DynamoDB table that temporarily (TTL) stores interaction events.
 *
 * These events are used as impressions for Entity-interaction dataset.
 */
export function createEntityInteractionEventTable(scope: Construct): TableV2 {
  const table = new dynamodb.TableV2(scope, 'EntityInteractionTable', {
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

  // Set the removal policy to destroy on stack deletion
  table.applyRemovalPolicy(RemovalPolicy.DESTROY);

  return table;
}
