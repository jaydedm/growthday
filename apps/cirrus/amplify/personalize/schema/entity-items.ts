import { Stack } from 'aws-cdk-lib';
import * as personalize from 'aws-cdk-lib/aws-personalize';
import { getResourceName } from '../../utils/resource';

/**
 * Creates `Entity` items schema.
 */
export function createEntityItemsSchema(stack: Stack) {
  return new personalize.CfnSchema(stack, 'EntityItemsSchema', {
    name: getResourceName('EntityItemsSchema'),
    domain: 'VIDEO_ON_DEMAND',
    schema: JSON.stringify({
      type: 'record',
      name: 'Items',
      namespace: 'com.amazonaws.personalize.schema',
      fields: [
        { name: 'ITEM_ID', type: 'string' },
        // GENRES represent entity type, name GENRES is mandatory, cannot be changed
        { name: 'GENRES', type: ['string'], categorical: true },
        { name: 'TITLE', type: ['string', 'null'] },
        { name: 'KEYWORDS', type: ['string', 'null'], categorical: true },
        { name: 'PUBLISHED', type: 'string', categorical: true },
        { name: 'CREATION_TIMESTAMP', type: 'long' }
      ],
      version: '1.0'
    })
  });
}
