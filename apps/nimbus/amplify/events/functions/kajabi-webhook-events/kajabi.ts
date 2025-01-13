import {
  createCustomEvent,
  createPurchaseEvent,
  determineKajabiSubscriptionStatus
} from './braze';
import { BrazeEventName, BrazeStore } from '../../common/types/types-braze';
import { logger } from './handler';
import {
  grantEntitlement,
  updateCustomerAttributes
} from '../../common/client/revenuecat-v1-client';
import { getActiveEntitlements } from '../../common/client/revenuecat-client';
import { fetchProduct } from '../../common/client/nimbus-client';
import { postBrazeUserTrack } from '../../common/client/braze-client';
import {
  KajabiWebhookEvent,
  KajabiPurchase,
  KajabiEventProcessor,
  mapKajabiEventToPurchase
} from './types';
import { fetchUserProfileFromCognitoByEmail } from '../../common/client/cognito-client';
import { UserProfile } from '../../common/types/types-cognito';
import { createCognitoUser } from '../../common/utils/cognito';
import { createUserExternalIdentifier } from '../../common/mutations/create-user-external-identifier';
import { createBrazeAttributes } from '../../common/utils/braze';
import { isVideoOrAudioProduct } from '../../common/entitlements';

export async function processKajabiWebhook(
  webhookEvent: KajabiWebhookEvent
): Promise<void> {
  const kajabiData = webhookEvent.detail.properties;

  // Skip if payment processor is Stripe and recurring
  if (
    kajabiData.payment_transaction.payment_processor?.toLowerCase() ===
      'stripe' &&
    kajabiData.recurring?.interval
  ) {
    logger.info('Skipping Stripe purchase event');
    return;
  }

  // Get user profile first from Cognito 3.0
  const userProfile = await getUserProfile(
    kajabiData.member.email,
    kajabiData.member.name
  );
  if (!userProfile) {
    throw new Error(
      `User profile not found for customer: ${kajabiData.member.email}`
    );
  }

  // Process purchase details
  const purchase: KajabiPurchase = mapKajabiEventToPurchase(webhookEvent);

  // Fetch product from Nimbus
  const product = await fetchProduct(
    BrazeStore.KAJABI,
    purchase.offerId.toString()
  );

  const entitlement = product.entitlements[0].identifier;
  if (!entitlement) {
    throw new Error(`Product ${product.productId} is missing entitlement`);
  }

  // Grant entitlement in RevenueCat
  await grantEntitlement(
    userProfile.uuid,
    entitlement,
    purchase.recurringInterval == 'month' ||
      purchase.recurringInterval == 'year'
      ? {
          endTime: calculateEndTime(
            purchase.purchaseDate,
            purchase.recurringInterval,
            purchase.recurringIntervalCount
          )
        }
      : 'lifetime'
  );

  await updateCustomerAttributes(userProfile);

  // Get active entitlements
  const activeEntitlements = await getActiveEntitlements(userProfile.uuid);
  const membershipStatus = !isVideoOrAudioProduct(product)
    ? determineKajabiSubscriptionStatus(purchase)
    : null;

  // Create event processor with all necessary data
  const eventProcessor: KajabiEventProcessor = {
    userProfile,
    purchase,
    brazeAttributes: createBrazeAttributes(
      userProfile,
      activeEntitlements,
      membershipStatus
    ),
    purchaseEvents: [
      createPurchaseEvent(
        userProfile.uuid,
        userProfile.email,
        purchase,
        BrazeEventName.INITIAL_PURCHASE,
        product
      )
    ],
    customEvents: [
      createCustomEvent(
        userProfile.uuid,
        userProfile.email,
        BrazeEventName.INITIAL_PURCHASE,
        product
      )
    ]
  };

  // Send to Braze
  await postBrazeUserTrack({
    attributes: [eventProcessor.brazeAttributes],
    events: eventProcessor.customEvents,
    purchases: eventProcessor.purchaseEvents
  });
}

function calculateEndTime(
  startDate: Date,
  interval: string,
  count: number = 1
): number {
  const date = new Date(startDate);
  switch (interval.toLowerCase()) {
    case 'month':
      date.setMonth(date.getMonth() + count);
      break;
    case 'year':
      date.setFullYear(date.getFullYear() + count);
      break;
    default:
      throw new Error(`Unsupported interval: ${interval}`);
  }
  return date.getTime();
}

// Retrieves or creates user profile from Cognito
async function getUserProfile(email: string, name: string) {
  let userProfile: UserProfile | null =
    await fetchUserProfileFromCognitoByEmail(email);

  if (!userProfile) {
    const cognitoUser = await createCognitoUser(email ?? '', name ?? '');
    userProfile = cognitoUser.userProfile;

    await createUserExternalIdentifier(
      {
        owner: cognitoUser.username,
        externalIdentifier: userProfile.uuid,
        type: 'UUID'
      },
      logger
    );
  }
  return userProfile;
}
