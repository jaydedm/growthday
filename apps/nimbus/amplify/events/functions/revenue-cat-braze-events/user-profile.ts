import {
  RcWebhookEventType,
  RevenueCatEvent
} from '../../common/types/types-revenue-cat';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { updateUserProfile } from '../../common/mutations/update-user-profile';
import { getUserProfile } from '../../common/queries/get-user-profile';

/**
 * CHPC entitlement for which we assign a badge.
 * The other 03_CHPC_* entitlements are not relevant for a badge:
 * - 03_CHPC_NEW is pre certification
 * - 03_CHPC_CHARGE, 03_CHPC_DECLARATION, 03_CHPC_LEADERSHIP are addons
 */
const CHPC_ENTITLEMENT = '03_CHPC_ACTIVE';

/** ULTRA entitlement for which we assign a batch. */
const ULTRA_ENTITLEMENT = '06_ULTRA';

const logger = new Logger({
  serviceName: 'RevenueCatToBrazeService',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

/**
 * Sets CHPC or ULTRA badge on `UserProfile` for purchase event and removes
 * a badge for expiration.
 */
export async function addUserBadges(event: RevenueCatEvent) {
  const props = event.properties;

  if (props.store !== 'PROMOTIONAL') {
    logger.debug(`Skipping badge setting for store ${props.store}`);
    return;
  }

  if (!props.productId) {
    logger.debug(`Skipping badge setting, missing product ID`);
    return;
  }

  if (isOfEntitlement(CHPC_ENTITLEMENT, event)) {
    await updateBadge(event, 'chpc');
  }

  if (isOfEntitlement(ULTRA_ENTITLEMENT, event)) {
    await updateBadge(event, 'ultra');
  }
}

function isOfEntitlement(entitlement: string, event: RevenueCatEvent): boolean {
  return event.properties.entitlementIds?.includes(entitlement) ?? false;
}

async function updateBadge(event: RevenueCatEvent, badgeKey: string) {
  const badgeValue = toBadgeValue(event);
  if (badgeValue === null) {
    logger.debug(`Skipping, not updating badge for ${event.event}`);
    return;
  }

  logger.info(
    `Setting badge ${badgeKey}:${badgeValue} for user ID ${event.userId}`
  );

  const userProfile = await getUserProfile(event.userId);

  await updateUserProfile({
    owner: event.userId,
    badges: {
      ...userProfile.badges,
      [badgeKey]: badgeValue
    }
  });
}

function toBadgeValue(event: RevenueCatEvent): boolean | null {
  switch (event.event) {
    case RcWebhookEventType.NON_RENEWING_PURCHASE:
      return true;
    case RcWebhookEventType.EXPIRATION:
      return false;
    default:
      return null;
  }
}
