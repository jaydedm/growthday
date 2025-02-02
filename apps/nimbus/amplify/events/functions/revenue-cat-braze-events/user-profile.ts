import { RevenueCatEvent } from '../../common/types/types-revenue-cat';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { updateUserProfile } from '../../common/mutations/update-user-profile';
import { getUserProfile } from '../../common/queries/get-user-profile';
import { getUserIdsByUserUuid } from '../../common/queries/get-user-id';
import { BrazeTrackEvent } from '../../common/types/types-braze';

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
export async function addUserBadges(
  event: RevenueCatEvent,
  brazeTrackEvents: BrazeTrackEvent[]
) {
  const props = event.properties;

  if (props.store !== 'PROMOTIONAL') {
    logger.debug(`Skipping badge update, store ${props.store}`);
    return;
  }

  if (!isChpcOrUltraEvent(event)) {
    logger.debug(`Skipping badge update, not a CHPC or ULTRA grant change`, {
      activeEntitlementIds: event.properties.entitlementIds
    });
    return;
  }

  const userIds = await getUserIdsByUserUuid(event.userId);

  await Promise.all(
    userIds.map((it) =>
      updateBadge(it, toActiveEntitlements(event.userId, brazeTrackEvents))
    )
  );
}

function isChpcOrUltraEvent(event: RevenueCatEvent): boolean {
  return [CHPC_ENTITLEMENT, ULTRA_ENTITLEMENT].some(
    (it) => event.properties.entitlementIds?.includes(it) ?? false
  );
}

export function toActiveEntitlements(
  userUuid: string,
  brazeTrackEvents: BrazeTrackEvent[]
): string[] {
  return (
    brazeTrackEvents.filter(
      (it) => it.attributes?.external_id === userUuid
    )?.[0].attributes?.active_entitlement_ids ?? []
  );
}

async function updateBadge(userId: string, activeEntitlements: string[]) {
  const userProfile = await getUserProfile(userId);

  if (!userProfile) {
    throw new Error(`User profile not found for user ID ${userId}`);
  }

  const badges = {
    ...(userProfile.badges ? userProfile.badges : {}),
    chpc: activeEntitlements.includes(CHPC_ENTITLEMENT),
    ultra: activeEntitlements.includes(ULTRA_ENTITLEMENT)
  };

  logger.info(`Setting badges for user ID ${userId}`, {
    badges
  });

  await updateUserProfile({
    owner: userId,
    badges
  });
}
