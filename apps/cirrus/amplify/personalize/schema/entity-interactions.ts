import * as personalize from 'aws-cdk-lib/aws-personalize';
import { getResourceName } from '../../utils/resource';
import { Stack } from 'aws-cdk-lib';
import { CfnSchema } from 'aws-cdk-lib/aws-personalize';

/**
 * Creates `Entity` interaction schema.
 */
export function createEntityInterationSchema(stack: Stack): CfnSchema {
  return new personalize.CfnSchema(stack, 'EntityInteractionsSchema', {
    name: getResourceName('EntityInteractionsSchema'),
    domain: 'VIDEO_ON_DEMAND',
    schema: JSON.stringify({
      type: 'record',
      name: 'Interactions',
      namespace: 'com.amazonaws.personalize.schema',
      fields: [
        { name: 'USER_ID', type: 'string' },
        { name: 'ITEM_ID', type: 'string' },
        { name: 'CHANNEL', type: 'string', categorical: true },
        {
          name: 'ENTITY_TYPE',
          type: ['string', 'null'],
          categorical: true
        },
        { name: 'PLAN_LEVEL', type: ['string', 'null'], categorical: true },
        {
          name: 'EVENT_SOURCE',
          type: ['string', 'null'],
          categorical: true
        },
        { name: 'EVENT_TYPE', type: 'string' },
        { name: 'TIMESTAMP', type: 'long' }
      ],
      version: '1.0'
    })
  });
}
