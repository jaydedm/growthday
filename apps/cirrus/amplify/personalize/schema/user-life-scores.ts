import { Stack } from 'aws-cdk-lib';
import * as personalize from 'aws-cdk-lib/aws-personalize';
import { getResourceName } from '../../utils/resource';

/**
 * Creates User life scores schema.
 */
export function createUserLifeScoresSchema(stack: Stack) {
  return new personalize.CfnSchema(stack, 'UsersLifescoreSchema', {
    name: getResourceName('UsersLifescoreSchema'),
    domain: 'VIDEO_ON_DEMAND',
    schema: JSON.stringify({
      type: 'record',
      name: 'Users',
      namespace: 'com.amazonaws.personalize.schema',
      fields: [
        { name: 'USER_ID', type: 'string' },
        { name: 'AVERAGE_SCORE', type: ['int', 'null'], categorical: true },
        { name: 'CLARITY_SCORE', type: ['int', 'null'], categorical: true },
        { name: 'COURAGE_SCORE', type: ['int', 'null'], categorical: true },
        { name: 'ENERGY_SCORE', type: ['int', 'null'], categorical: true },
        {
          name: 'INFLUENCE_SCORE',
          type: ['int', 'null'],
          categorical: true
        },
        { name: 'MOOD_SCORE', type: ['int', 'null'], categorical: true },
        {
          name: 'MOVEMENT_SCORE',
          type: ['int', 'null'],
          categorical: true
        },
        {
          name: 'NECESSITY_SCORE',
          type: ['int', 'null'],
          categorical: true
        },
        {
          name: 'NUTRITION_SCORE',
          type: ['int', 'null'],
          categorical: true
        },
        {
          name: 'PRODUCTIVITY_SCORE',
          type: ['int', 'null'],
          categorical: true
        },
        { name: 'SLEEP_SCORE', type: ['int', 'null'], categorical: true }
      ],
      version: '1.0'
    })
  });
}
