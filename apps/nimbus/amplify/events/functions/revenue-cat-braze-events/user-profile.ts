import { RevenueCatEvent } from '../../common/types/types-revenue-cat';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { updateUserProfile } from '../../common/mutations/update-user-profile';

/**
 * List of current CHPC entitlements as defined in RevenueCat.
 */
const CHPC_ENTITLEMENTS = [
  '03_CHPC_ACTIVE',
  '03_CHPC_NEW',
  '03_CHPC_CHARGE',
  '03_CHPC_DECLARATION',
  '03_CHPC_LEADERSHIP'
];

/**
 * List of current ULTRA entitlements as defined in RevenueCat.
 */
const ULTRA_ENTITLEMENTS = ['06_ULTRA'];

const logger = new Logger({
  serviceName: 'RevenueCatToBrazeService',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

export async function addBadges(event: RevenueCatEvent) {
  const props = event.properties;

  if (props.store !== 'PROMOTIONAL') {
    logger.info(`Skipping badge setting for store ${props.store}`);
    return;
  }

  if (!props.productId) {
    logger.info(`Skipping badge setting, missing product ID`);
    return;
  }

  if (CHPC_ENTITLEMENTS.includes(props.productId)) {
    await updateUserProfile({
      owner: props.appUserId,
      badges: {
        chpc: true
      }
    });
  }

  if (ULTRA_ENTITLEMENTS.includes(props.productId)) {
    await updateUserProfile({
      owner: props.appUserId,
      badges: {
        ultra: true
      }
    });
  }
}
